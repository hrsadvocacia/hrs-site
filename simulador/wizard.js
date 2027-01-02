// @ts-check
/**
 * Controlador da interface do Simulador (equivalente ao 'use client').
 * Carrega os parâmetros, conduz o wizard de 4 passos, chama o motor puro
 * (engine.js) e renderiza o resultado + captura de lead.
 *
 * @module simulador/wizard
 */
import { simular, ParametroPendenteError, EntradaInvalidaError, EnteTetoIndefinidoError } from './engine.js';

/** @typedef {import('./tipos.js').Parametros} Parametros */

// ─── Configuração ───────────────────────────────────────────────────────────
// Endpoint de gravação de lead. Deixe '' até definir o mecanismo (ex.: URL de
// um Google Apps Script Web App vinculado à planilha). Enquanto vazio, o lead
// NÃO é enviado por rede — o contato acontece só pelo WhatsApp iniciado pelo
// usuário (modelo passivo, conforme Provimento 205/2021).
const LEAD_ENDPOINT = '';
// Número de WhatsApp para o contato iniciado pelo usuário (unidade principal).
const WHATSAPP = '5586988064858';

const DISCLAIMER =
  'Esta é uma ferramenta informativa e gratuita. O resultado é uma <strong>estimativa</strong> ' +
  'baseada nas informações fornecidas e nos parâmetros legais vigentes, e <strong>não constitui ' +
  'consulta, parecer ou promessa de resultado</strong>. Valores, índices de atualização, tributação ' +
  'e prazos variam conforme o caso concreto, o ente devedor e a natureza da verba. Somente a análise ' +
  'dos autos por advogado permite conclusão segura.';

const PASSOS = [
  'Quem é o devedor?',
  'Qual a natureza e o valor?',
  'Situação atual',
  'Resultado',
];

// ─── Helpers ─────────────────────────────────────────────────────────────────
/** @param {number} n */
const fmtBRL = (n) => 'R$ ' + n.toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
/** @param {string} id */
const $ = (id) => /** @type {HTMLElement} */ (document.getElementById(id));

/** Texto amigável da faixa de prazo. @param {import('./tipos.js').FaixaPrazo} f */
function textoFaixaPrazo(f) {
  const m = (n) => `${n} ${n === 1 ? 'mês' : 'meses'}`;
  if (f.semPrazoFinal) return `A partir de ${m(f.minMeses)}`;
  if (f.minMeses === f.maxMeses) return m(f.minMeses);
  return `${f.minMeses} a ${f.maxMeses} meses`;
}

/** Máscara de moeda: mantém só dígitos, interpreta como centavos. @param {HTMLInputElement} el */
function aplicarMascaraMoeda(el) {
  const digitos = el.value.replace(/\D/g, '');
  if (!digitos) { el.value = ''; return; }
  const centavos = parseInt(digitos, 10);
  el.value = fmtBRL(centavos / 100);
}
/** @param {HTMLInputElement} el @returns {number} */
function valorNumerico(el) {
  const digitos = el.value.replace(/\D/g, '');
  return digitos ? parseInt(digitos, 10) / 100 : 0;
}

/** Lê parâmetros de UTM/origem da URL. @returns {string} */
function origemUTM() {
  const p = new URLSearchParams(location.search);
  const campos = ['utm_source', 'utm_medium', 'utm_campaign', 'utm_content', 'utm_term'];
  const partes = campos.map((c) => p.get(c)).filter(Boolean);
  return partes.length ? partes.join(' | ') : (document.referrer || 'direto');
}

// ─── Estado ──────────────────────────────────────────────────────────────────
let passo = 1;
/** @type {Parametros | null} */
let PARAMS = null;

// ─── Inicialização ───────────────────────────────────────────────────────────
async function init() {
  const form = $('simForm');
  if (!form) return;
  try {
    const resp = await fetch('data/parametros.json', { cache: 'no-store' });
    PARAMS = await resp.json();
  } catch {
    PARAMS = null;
  }
  popularEntes();
  ligarEventos();
  irParaPasso(1);
}

function popularEntes() {
  const sel = /** @type {HTMLSelectElement} */ ($('f-ente'));
  if (!sel || !PARAMS) return;
  for (const ente of PARAMS.entes) {
    const opt = document.createElement('option');
    opt.value = ente.id;
    opt.textContent = ente.nome;
    sel.appendChild(opt);
  }
}

function ligarEventos() {
  $('btnNext').addEventListener('click', () => { if (validarPasso(passo)) irParaPasso(passo + 1); });
  $('btnBack').addEventListener('click', () => irParaPasso(passo - 1));
  $('simForm').addEventListener('submit', (e) => { e.preventDefault(); if (validarPasso(3)) calcular(); });

  const valor = /** @type {HTMLInputElement} */ ($('f-valor'));
  valor.addEventListener('input', () => aplicarMascaraMoeda(valor));

  // Mostra/oculta data de expedição
  document.querySelectorAll('input[name="expedido"]').forEach((r) =>
    r.addEventListener('change', () => {
      const sim = /** @type {HTMLInputElement} */ (document.querySelector('input[name="expedido"]:checked')).value === 'sim';
      $('wrap-dataExpedicao').hidden = !sim;
    })
  );
}

// ─── Navegação ───────────────────────────────────────────────────────────────
/** @param {number} n */
function irParaPasso(n) {
  passo = Math.min(3, Math.max(1, n));
  for (let i = 1; i <= 3; i++) $('step' + i).hidden = i !== passo;
  // progresso
  const lis = document.querySelectorAll('#simProgress li');
  lis.forEach((li, i) => {
    li.className = i < passo - 1 ? 'done' : i === passo - 1 ? 'current' : '';
  });
  $('simStepLabel').innerHTML = `Passo ${passo} de 4 &middot; ${PASSOS[passo - 1]}`;
  $('btnBack').hidden = passo === 1;
  $('btnNext').hidden = passo === 3;
  $('btnCalc').hidden = passo !== 3;
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

/** @param {string} id @param {boolean} mostrar */
function erro(id, mostrar) { $(id).hidden = !mostrar; }

/** @param {number} n @returns {boolean} */
function validarPasso(n) {
  if (n === 1) {
    const ok = !!(/** @type {HTMLSelectElement} */ ($('f-ente')).value);
    erro('err-ente', !ok);
    return ok;
  }
  if (n === 2) {
    const nat = document.querySelector('input[name="natureza"]:checked');
    const valor = valorNumerico(/** @type {HTMLInputElement} */ ($('f-valor')));
    const dataBase = /** @type {HTMLInputElement} */ ($('f-dataBase')).value;
    const hojeISO = new Date().toISOString().slice(0, 10);
    erro('err-natureza', !nat);
    erro('err-valor', !(valor > 0));
    erro('err-dataBase', !(dataBase && dataBase <= hojeISO));
    return !!nat && valor > 0 && !!dataBase && dataBase <= hojeISO;
  }
  if (n === 3) {
    const expedido = /** @type {HTMLInputElement} */ (document.querySelector('input[name="expedido"]:checked')).value === 'sim';
    const hojeISO = new Date().toISOString().slice(0, 10);
    let ok = true;
    if (expedido) {
      const d = /** @type {HTMLInputElement} */ ($('f-dataExpedicao')).value;
      ok = !!d && d <= hojeISO;
      erro('err-dataExpedicao', !ok);
    }
    const pctEl = /** @type {HTMLInputElement} */ ($('f-honorarios'));
    const pct = pctEl.value ? Number(pctEl.value) : 0;
    const pctOk = pct >= 0 && pct <= 100;
    erro('err-honorarios', !pctOk);
    return ok && pctOk;
  }
  return true;
}

// ─── Cálculo + render ────────────────────────────────────────────────────────
function calcular() {
  if (!PARAMS) return;
  const expedido = /** @type {HTMLInputElement} */ (document.querySelector('input[name="expedido"]:checked')).value === 'sim';
  const pctEl = /** @type {HTMLInputElement} */ ($('f-honorarios'));

  /** @type {import('./tipos.js').EntradaSimulacao} */
  const entrada = {
    ente: /** @type {HTMLSelectElement} */ ($('f-ente')).value,
    naturezaCredito: /** @type {any} */ (/** @type {HTMLInputElement} */ (document.querySelector('input[name="natureza"]:checked')).value),
    valorBruto: valorNumerico(/** @type {HTMLInputElement} */ ($('f-valor'))),
    dataBaseValor: /** @type {HTMLInputElement} */ ($('f-dataBase')).value,
    temPreferencia: /** @type {HTMLInputElement} */ (document.querySelector('input[name="preferencia"]:checked')).value === 'sim',
    jaExpedido: expedido,
    dataExpedicao: expedido ? /** @type {HTMLInputElement} */ ($('f-dataExpedicao')).value : undefined,
    honorariosContratuaisPct: pctEl.value ? Number(pctEl.value) : 0,
    destacarHonorarios: /** @type {HTMLInputElement} */ ($('f-destacar')).checked,
  };

  const alvo = $('simResult');
  try {
    const r = simular(entrada, PARAMS);
    alvo.innerHTML = renderResultado(r, entrada);
    ligarLead(entrada, r);
  } catch (e) {
    if (e instanceof EnteTetoIndefinidoError) {
      alvo.innerHTML = renderTetoIndefinido();
      ligarLead(entrada, null);
    } else if (e instanceof ParametroPendenteError) {
      alvo.innerHTML = renderEmConfiguracao();
    } else if (e instanceof EntradaInvalidaError) {
      alvo.innerHTML = `<div class="sim-config"><h2>Revise os dados</h2><p>${e.message}</p></div>`;
    } else {
      alvo.innerHTML = `<div class="sim-config"><h2>Não foi possível calcular</h2><p>Tente novamente ou fale com o escritório.</p></div>`;
    }
  }
  alvo.hidden = false;
  $('simStepLabel').innerHTML = 'Passo 4 de 4 &middot; Resultado';
  document.querySelectorAll('#simProgress li').forEach((li) => (li.className = 'done'));
  alvo.focus();
  alvo.scrollIntoView({ behavior: 'smooth', block: 'start' });
}

/**
 * @param {import('./tipos.js').ResultadoSimulacao} r
 * @param {import('./tipos.js').EntradaSimulacao} entrada
 */
function renderResultado(r, entrada) {
  const isRPV = r.classificacao === 'RPV';
  const rotulo = isRPV ? 'RPV — Requisição de Pequeno Valor' : 'Precatório';

  const renuncia = r.cenarioRenuncia
    ? `<div class="res-card res-renuncia">
        <h3>Existe uma escolha a considerar</h3>
        <div class="res-tradeoff-nums">
          <div class="res-tradeoff-num"><span class="n">${fmtBRL(r.cenarioRenuncia.perdaEmReais)}</span><span class="l">valor de que se abre mão</span></div>
          <div class="res-tradeoff-num"><span class="n">~${r.cenarioRenuncia.ganhoEmTempoMeses} meses</span><span class="l">a menos de espera (estimativa)</span></div>
          <div class="res-tradeoff-num"><span class="n">${fmtBRL(r.cenarioRenuncia.valorAposRenuncia)}</span><span class="l">recebido como RPV</span></div>
        </div>
        <p>${r.cenarioRenuncia.textoTradeoff}</p>
      </div>` : '';

  const descLinhas = [];
  if (r.descontosEstimados.honorariosContratuais != null) {
    const destac = entrada.destacarHonorarios;
    descLinhas.push(`<div class="res-linha"><span>Honorários contratuais${destac ? ' (destacados na origem)' : ''}</span><span class="val">${destac ? '—' : '−'} ${fmtBRL(r.descontosEstimados.honorariosContratuais)}</span></div>`);
  }
  const descontos = `<div class="res-card">
      <h3>Descontos estimados e valor líquido</h3>
      <div class="res-linha"><span>Valor de referência</span><span class="val">${fmtBRL(r.valorAtualizadoEstimado)}</span></div>
      ${descLinhas.join('')}
      <div class="res-liquido"><span class="lbl">Líquido estimado</span><span class="val">${fmtBRL(r.liquidoEstimado)}</span></div>
      <p style="margin-top:12px;font-size:15px;color:var(--apagado);">${r.descontosEstimados.observacao}</p>
    </div>`;

  const alertas = r.alertas.length
    ? `<div class="res-card"><h3>Pontos de atenção</h3><ul class="res-alertas">${r.alertas.map((a) => `<li>${a}</li>`).join('')}</ul></div>`
    : '';

  const premissas = `<details class="res-card res-premissas">
      <summary>Premissas usadas neste cálculo</summary>
      <ol>${r.premissas.map((p) => `<li>${p}</li>`).join('')}</ol>
    </details>`;

  return `
    <div class="res-verdict ${isRPV ? 'is-rpv' : 'is-precatorio'}">
      <p class="res-tag">Classificação estimada</p>
      <p class="res-class">${r.classificacao}</p>
      <p class="res-valor">${rotulo} &middot; valor de referência ${fmtBRL(r.valorAtualizadoEstimado)}</p>
    </div>

    <div class="res-card">
      <h3>Prazo estimado de recebimento</h3>
      <p class="res-prazo-faixa">${textoFaixaPrazo(r.faixaPrazo)}</p>
      <p>${r.faixaPrazo.textoExplicativo}</p>
    </div>

    ${renuncia}
    ${descontos}
    ${alertas}
    ${premissas}

    <div class="sim-disclaimer">${DISCLAIMER}</div>

    ${renderLead()}
  `;
}

function renderLead() {
  return `
    <div class="lead-block" id="leadBlock">
      <h2>Quer a análise do seu caso concreto?</h2>
      <p class="lead-sub">Converse com um advogado do escritório pelo WhatsApp. A conversa é iniciada por você e nada é enviado por esta página.</p>
      <form id="leadForm" novalidate>
        <div class="sim-field"><label for="l-nome">Seu primeiro nome (opcional)</label><input type="text" id="l-nome" name="nome" autocomplete="given-name" maxlength="40" /></div>
        <a class="bt verde js-wa btn-whatsapp" id="l-whatsapp-btn" href="https://wa.me/${WHATSAPP}" target="_blank" rel="noopener">Falar com o advogado pelo WhatsApp</a>
        <p class="lead-status">Você confere a mensagem no WhatsApp antes de enviar. Veja a <a href="/privacidade.html">Política de Privacidade</a>.</p>
      </form>
    </div>`;
}

function renderTetoIndefinido() {
  const ente = PARAMS && PARAMS.entes.find((e) => e.tetoInformadoPeloUsuario);
  const ref = ente ? ente.tetoRPV.fonte : '';
  return `
    <div class="sim-config">
      <h2>Depende da lei do ente devedor</h2>
      <p>Para outros entes públicos, o teto que separa RPV de precatório é definido pela <strong>lei local</strong> de cada um, e por isso não é possível classificar automaticamente o seu crédito aqui.</p>
      <p style="font-size:15px;color:var(--apagado);">${ref}</p>
      <p>Uma análise dos autos por um advogado permite identificar o teto aplicável ao seu caso e a estimativa de recebimento.</p>
    </div>
    <div class="sim-disclaimer">${DISCLAIMER}</div>
    ${renderLead()}`;
}

function renderEmConfiguracao() {
  return `
    <div class="sim-config">
      <h2>Simulador em configuração</h2>
      <p>Os parâmetros legais desta ferramenta estão sendo conferidos por um advogado do escritório antes de entrarem no ar. Enquanto isso, você pode falar diretamente com a nossa equipe para uma orientação sobre o seu crédito.</p>
      <a class="bt verde js-wa btn-whatsapp" href="https://wa.me/${WHATSAPP}?text=${encodeURIComponent('Olá, tenho um crédito contra o poder público e gostaria de uma orientação.')}" target="_blank" rel="noopener">Falar com o escritório</a>
    </div>
    <div class="sim-disclaimer">${DISCLAIMER}</div>`;
}

/**
 * @param {import('./tipos.js').EntradaSimulacao} entrada
 * @param {import('./tipos.js').ResultadoSimulacao} r
 */
function ligarLead(entrada, r) {
  const link = /** @type {HTMLAnchorElement} */ ($('l-whatsapp-btn'));
  if (!link) return;
  // Sem coleta de dados: o nome (opcional) só entra no texto da mensagem que a
  // própria pessoa confere e envia no WhatsApp (Provimento 205/2021).
  const atualizar = () => {
    const nome = /** @type {HTMLInputElement} */ ($('l-nome')).value.trim();
    const msg = `Olá, usei o simulador de precatório/RPV no site e gostaria de uma análise do meu caso.${nome ? ` Meu nome é ${nome}.` : ''}`;
    link.href = `https://wa.me/${WHATSAPP}?text=${encodeURIComponent(msg)}`;
  };
  ['pointerdown', 'focus', 'click'].forEach((ev) => link.addEventListener(ev, atualizar));
  link.addEventListener('click', (e) => {
    // Pergunta o estado e abre o número certo: (86) PI e MA, (62) GO.
    if (window.HRSfalar) { e.preventDefault(); window.HRSfalar(decodeURIComponent(link.href.split('?text=')[1])); }
    else if (window.HRS) window.HRS.registrarContato({ area: 'precatorio' });
  });
  atualizar();
}

if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
else init();
