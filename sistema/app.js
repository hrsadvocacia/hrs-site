/* =====================================================================
   Sistema HRS Advocacia — Etapa 1 (base + clientes)
   ---------------------------------------------------------------------
   VERSÃO DE TESTE: os dados ficam no navegador (localStorage), com
   clientes fictícios. Quando o banco (Neon/Postgres) estiver ligado na
   Vercel, só o objeto `dados` abaixo muda: passa a chamar /api/clientes.
   ===================================================================== */
{
'use strict';

/* ---------- Tabelas fixas ---------- */
const AREAS = [
  { id: 'trabalhista', nome: 'Trabalhista' },
  { id: 'familia', nome: 'Família' },
  { id: 'previdenciario', nome: 'Previdenciário' },
  { id: 'imobiliario', nome: 'Imobiliário' },
  { id: 'civel', nome: 'Cível' },
  { id: 'empresarial', nome: 'Empresarial' }
];
const ORIGENS = ['Google Ads', 'Instagram', 'Facebook', 'Indicação', 'Site', 'WhatsApp direto', 'Outro'];
const RESP = [
  { id: 'aluisio', nome: 'Dr. Aluísio Holanda', curto: 'Aluísio' },
  { id: 'paulo', nome: 'Dr. Paulo Ramalho', curto: 'Paulo' },
  { id: 'adrielly', nome: 'Dra. Adrielly Sousa', curto: 'Adrielly' }
];
const UFS = ['PI','MA','GO','DF','AC','AL','AP','AM','BA','CE','ES','MS','MT','MG','PA','PB','PR','PE','RJ','RN','RS','RO','RR','SC','SP','SE','TO'];
const EST_CIVIL = ['Solteiro(a)', 'Casado(a)', 'União estável', 'Divorciado(a)', 'Separado(a)', 'Viúvo(a)'];
const BANCOS = ['Banco do Brasil', 'Caixa Econômica Federal', 'Bradesco', 'Itaú', 'Santander', 'Banco do Nordeste', 'Nubank', 'Inter', 'C6 Bank', 'Mercado Pago', 'PicPay'];

const MENU = [
  { grupo: null, itens: [{ id: 'painel', nome: 'Painel', ic: 'painel', etapa: 'Etapa 3' }] },
  { grupo: 'Operação', itens: [
    { id: 'clientes', nome: 'Clientes', ic: 'clientes' },
    { id: 'processos', nome: 'Processos', ic: 'processos', etapa: 'Etapa 2' },
    { id: 'prazos', nome: 'Prazos e intimações', ic: 'prazos', etapa: 'Etapa 4' },
    { id: 'documentos', nome: 'Pedidos de documentos', ic: 'docs', etapa: 'Etapa 4' },
    { id: 'procuracoes', nome: 'Procurações', ic: 'procuracao', etapa: 'Etapa 4' }
  ] },
  { grupo: 'Comunicação', itens: [{ id: 'whatsapp', nome: 'WhatsApp', ic: 'whats', etapa: 'Depois' }] },
  { grupo: 'Resultados', itens: [
    { id: 'comissoes', nome: 'Comissões', ic: 'comissao', etapa: 'Depois' },
    { id: 'metas', nome: 'Metas do tráfego', ic: 'metas', etapa: 'Final' }
  ] },
  { grupo: 'Administração', itens: [
    { id: 'usuarios', nome: 'Usuários', ic: 'usuarios', etapa: 'Etapa 1b' },
    { id: 'configuracoes', nome: 'Configurações', ic: 'config', etapa: 'Depois' }
  ] }
];
const FUTURO = {
  painel: ['Painel', 'O resumo do escritório numa tela só.', ['Prazos da semana, com os vencidos em destaque', 'Processos por etapa, com clique para abrir a lista', 'Clientes novos por mês e por área', 'Últimas alterações feitas pela equipe']],
  processos: ['Processos', 'Quadro com uma coluna por etapa: arrasta o cartão para mudar de etapa.', ['Etapas: aguardando documentos, em análise, protocolar, protocolado, trânsito em julgado, cumprimento, finalizado', 'Cada cartão mostra cliente, área, número CNJ e os documentos que faltam', 'Lista e quadro, com filtro por responsável e por área', 'Ligado à ficha do cliente']],
  prazos: ['Prazos e intimações', 'Controle de prazos, audiências e intimações.', ['Cadastro de prazo com data, processo e responsável', 'Aviso dos prazos que vencem em até 7 dias', 'Depois: busca automática das publicações no Diário da Justiça']],
  documentos: ['Pedidos de documentos', 'Pedir documentos ao cliente e acompanhar o que já chegou.', ['Lista de documentos por tipo de caso', 'Situação: aguardando, enviado, sem resposta', 'Mensagem pronta para mandar pelo WhatsApp']],
  procuracoes: ['Procurações', 'Gerar a procuração com os dados da ficha do cliente.', ['Modelos de procuração e contrato de honorários', 'Preenchimento automático com nome, CPF, estado civil, profissão e endereço', 'Download em PDF e DOCX']],
  whatsapp: ['WhatsApp', 'Conversas com clientes ligadas à ficha de cada um.', ['Histórico de conversas por cliente', 'Mensagens prontas (modelos)', 'Funil de atendimento: do primeiro contato até o contrato']],
  comissoes: ['Comissões', 'Controle de comissões de captadores e parceiros.', ['Lançar comissão por cliente ou processo', 'Situação: a conferir, a pagar, paga']],
  metas: ['Metas do tráfego', 'Metas semanais ligadas ao investimento de R$ 210 por semana em anúncios.', ['Investido na semana x contatos recebidos', 'Custo por contato e custo por cliente fechado', 'Usa o campo “Origem” da ficha do cliente para saber quem veio dos anúncios']],
  usuarios: ['Usuários', 'Quem entra no sistema e o que cada um pode fazer.', ['Login individual com senha', 'Perfis: advogado(a), secretaria, captador', 'Registro de quem alterou o quê']],
  configuracoes: ['Configurações', 'Dados do escritório e preferências.', ['Dados do escritório (endereço, OAB, logotipo)', 'Campos extras no cadastro de clientes']]
};

/* ---------- Utilidades ---------- */
const $ = (s, el = document) => el.querySelector(s);
const esc = (v) => String(v ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const so = (v) => String(v ?? '').replace(/\D/g, '');
const norm = (v) => String(v ?? '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();
const icone = (id) => `<svg><use href="#i-${id}"/></svg>`;
const areaNome = (id) => (AREAS.find((a) => a.id === id) || {}).nome || id;
const resp = (id) => RESP.find((r) => r.id === id) || { nome: '—', curto: '—' };

function iniciais(nome) {
  const ignora = ['da', 'de', 'do', 'dos', 'das', 'e', 'ltda', 'me', 'sa', 's/a', 'dr.', 'dra.'];
  const p = String(nome || '').trim().split(/\s+/).filter((w) => !ignora.includes(w.toLowerCase()));
  if (!p.length) return '?';
  return ((p[0][0] || '') + (p.length > 1 ? p[p.length - 1][0] : '')).toUpperCase();
}
function dataBR(iso) {
  if (!iso) return '';
  if (/^\d{4}-\d{2}-\d{2}$/.test(iso)) { const [a, m, d] = iso.split('-'); return `${d}/${m}/${a}`; }
  return new Date(iso).toLocaleDateString('pt-BR');
}
function dataHoraBR(iso) {
  const d = new Date(iso);
  return d.toLocaleDateString('pt-BR') + ' às ' + d.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' });
}
function idade(nasc) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(nasc || '')) return null;
  const [a, m, d] = nasc.split('-').map(Number);
  const h = new Date();
  let i = h.getFullYear() - a;
  if (h.getMonth() + 1 < m || (h.getMonth() + 1 === m && h.getDate() < d)) i--;
  return i;
}

/* máscaras */
function fmtCPF(v) { const d = so(v).slice(0, 11); return d.replace(/(\d{3})(\d)/, '$1.$2').replace(/(\d{3})(\d)/, '$1.$2').replace(/(\d{3})(\d{1,2})$/, '$1-$2'); }
function fmtCNPJ(v) { const d = so(v).slice(0, 14); return d.replace(/^(\d{2})(\d)/, '$1.$2').replace(/^(\d{2})\.(\d{3})(\d)/, '$1.$2.$3').replace(/\.(\d{3})(\d)/, '.$1/$2').replace(/(\d{4})(\d)/, '$1-$2'); }
function fmtDoc(v, tipo) { return tipo === 'PJ' ? fmtCNPJ(v) : fmtCPF(v); }
function fmtTel(v) {
  const d = so(v).slice(0, 11);
  if (d.length <= 2) return d.length ? '(' + d : '';
  if (d.length <= 6) return `(${d.slice(0, 2)}) ${d.slice(2)}`;
  if (d.length <= 10) return `(${d.slice(0, 2)}) ${d.slice(2, 6)}-${d.slice(6)}`;
  return `(${d.slice(0, 2)}) ${d.slice(2, 7)}-${d.slice(7)}`;
}
function fmtCEP(v) { const d = so(v).slice(0, 8); return d.length > 5 ? d.slice(0, 5) + '-' + d.slice(5) : d; }

/* validação de CPF/CNPJ (dígitos verificadores) */
function dvCPF(base) {
  let s = 0; for (let i = 0; i < base.length; i++) s += Number(base[i]) * (base.length + 1 - i);
  const r = (s * 10) % 11; return r === 10 ? 0 : r;
}
function cpfValido(v) {
  const d = so(v); if (d.length !== 11 || /^(\d)\1+$/.test(d)) return false;
  return dvCPF(d.slice(0, 9)) === Number(d[9]) && dvCPF(d.slice(0, 10)) === Number(d[10]);
}
function dvCNPJ(base) {
  const pesos = base.length === 12 ? [5,4,3,2,9,8,7,6,5,4,3,2] : [6,5,4,3,2,9,8,7,6,5,4,3,2];
  const s = pesos.reduce((t, p, i) => t + p * Number(base[i]), 0) % 11;
  return s < 2 ? 0 : 11 - s;
}
function cnpjValido(v) {
  const d = so(v); if (d.length !== 14 || /^(\d)\1+$/.test(d)) return false;
  return dvCNPJ(d.slice(0, 12)) === Number(d[12]) && dvCNPJ(d.slice(0, 13)) === Number(d[13]);
}

/* ---------- Armazenamento (teste) ---------- */
const CHAVE = 'hrs_sistema_teste_v1';
const CHAVE_SESSAO = 'hrs_sistema_sessao_teste';
const memoria = {};
function ler(k) {
  try { const v = localStorage.getItem(k); if (v) return JSON.parse(v); } catch (e) { /* sem localStorage */ }
  return memoria[k] ?? null;
}
function gravar(k, v) {
  memoria[k] = v;
  try { if (v === null) localStorage.removeItem(k); else localStorage.setItem(k, JSON.stringify(v)); } catch (e) { /* fica só na memória */ }
}

/* Clientes fictícios para a demonstração */
function exemplos() {
  let semente = 20261210;
  const rnd = (n) => { semente = (semente * 16807) % 2147483647; return semente % n; };
  const digitos = (n) => Array.from({ length: n }, () => rnd(10)).join('');
  const cpf = () => { const b = digitos(9); const d1 = dvCPF(b); return b + d1 + dvCPF(b + d1); };
  const cnpj = () => { const b = digitos(8) + '0001'; const d1 = dvCNPJ(b); return b + d1 + dvCNPJ(b + d1); };
  const agora = Date.now();
  const L = [
    // tipo, nome, áreas, origem, resp, cidade, uf, ddd, dias atrás, extras
    ['PF', 'Maria do Socorro Alves Lima', ['previdenciario'], 'Google Ads', 'adrielly', 'Teresina', 'PI', '86', 2, { nasc: '1961-03-14', civil: 'Viúvo(a)', prof: 'Lavradora', nb: '1789456230', banco: 'Caixa Econômica Federal' }],
    ['PF', 'José Ribamar Costa Filho', ['trabalhista'], 'Google Ads', 'paulo', 'Timon', 'MA', '99', 5, { nasc: '1988-07-02', civil: 'Casado(a)', prof: 'Motorista de caminhão' }],
    ['PF', 'Francisca Pereira dos Santos', ['previdenciario', 'familia'], 'Indicação', 'aluisio', 'Teresina', 'PI', '86', 11, { nasc: '1958-11-23', civil: 'Divorciado(a)', prof: 'Costureira', nb: '1623987451' }],
    ['PF', 'Antônio Carlos Nunes', ['trabalhista'], 'Instagram', 'paulo', 'Parnaíba', 'PI', '86', 17, { semDoc: true, prof: 'Vigilante' }],
    ['PJ', 'Construtora Serra Azul Ltda', ['empresarial', 'civel'], 'Indicação', 'adrielly', 'Goiânia', 'GO', '62', 24, { rep: 'Ricardo Menezes Prado' }],
    ['PF', 'Raimunda Oliveira Sousa', ['previdenciario'], 'Google Ads', 'adrielly', 'Caxias', 'MA', '99', 32, { nasc: '1966-01-30', civil: 'Casado(a)', prof: 'Do lar', nb: '1805632147' }],
    ['PF', 'Lucas Henrique Barbosa', ['trabalhista'], 'Site', 'adrielly', 'Anápolis', 'GO', '62', 40, { nasc: '1995-05-19', civil: 'Solteiro(a)', prof: 'Auxiliar de logística' }],
    ['PF', 'Ana Beatriz Moura Carvalho', ['familia'], 'Instagram', 'aluisio', 'Teresina', 'PI', '86', 51, { nasc: '1990-09-08', civil: 'Casado(a)', prof: 'Professora' }],
    ['PF', 'Pedro Henrique Lopes', ['trabalhista'], 'Google Ads', 'paulo', 'Brasília', 'DF', '61', 59, { semDoc: true, prof: 'Garçom' }],
    ['PJ', 'Mercadinho Bom Preço Ltda', ['civel'], 'Indicação', 'paulo', 'Picos', 'PI', '89', 74, { rep: 'Edvaldo Gomes Leal' }],
    ['PF', 'Josefa Maria da Conceição', ['imobiliario'], 'Site', 'aluisio', 'Picos', 'PI', '89', 88, { nasc: '1954-02-12', civil: 'Viúvo(a)', prof: 'Aposentada', inativo: true }],
    ['PF', 'Francisco das Chagas Rocha', ['civel'], 'Google Ads', 'aluisio', 'Teresina', 'PI', '86', 109, { nasc: '1949-06-27', civil: 'Casado(a)', prof: 'Servidor público aposentado' }]
  ];
  const ruas = ['Rua Areolino de Abreu', 'Avenida Frei Serafim', 'Rua Coelho Rodrigues', 'Rua São Pedro', 'Avenida Getúlio Vargas', 'Rua Quinze de Novembro'];
  const bairros = ['Centro', 'Jóquei', 'Dirceu Arcoverde', 'São Cristóvão', 'Parque Piauí', 'Fátima'];
  return L.map(([tipo, nome, areas, origem, r, cidade, uf, ddd, dias, x], i) => {
    const criado = new Date(agora - dias * 86400000 - rnd(36000) * 1000).toISOString();
    const quem = resp(r).nome.replace(/^Dra?\. /, '');
    return {
      id: 'ex' + (i + 1), tipo, nome, doc: x.semDoc ? '' : (tipo === 'PJ' ? cnpj() : cpf()),
      nascimento: x.nasc || '', responsavel: r, areas, origem, situacao: x.inativo ? 'inativo' : 'ativo',
      celular: ddd + '9' + digitos(8), telefone2: '', email: tipo === 'PJ' ? 'contato@' + norm(nome.split(' ')[0]) + '.com.br' : '',
      cep: tipo === 'PJ' || i % 2 ? '64000' + digitos(3) : '', logradouro: ruas[i % ruas.length], numero: String(100 + rnd(1800)), complemento: '',
      bairro: bairros[i % bairros.length], cidade, uf, estadoCivil: x.civil || '', nacionalidade: tipo === 'PF' ? 'Brasileira' : '',
      profissao: x.prof || '', rg: '', nb: x.nb || '', representante: x.rep || '', repCpf: x.rep ? cpf() : '',
      banco: x.banco || '', agencia: x.banco ? digitos(4) : '', conta: x.banco ? digitos(6) + '-' + rnd(10) : '', tipoConta: x.banco ? 'Poupança' : '', pix: '',
      obs: origem === 'Google Ads' ? 'Chegou pelo anúncio e chamou no WhatsApp.' : '',
      criadoEm: criado,
      historico: [{ em: criado, por: quem, acao: 'Cadastrou o cliente' }]
    };
  });
}

/* Camada de dados. Na versão com banco, cada função vira um fetch('/api/clientes'...). */
const dados = {
  async listar() {
    let l = ler(CHAVE);
    if (!Array.isArray(l)) { l = exemplos(); gravar(CHAVE, l); }
    return l.slice().sort((a, b) => b.criadoEm.localeCompare(a.criadoEm));
  },
  async salvar(c) {
    const l = await this.listar();
    const i = l.findIndex((x) => x.id === c.id);
    if (i >= 0) l[i] = c; else l.push(c);
    gravar(CHAVE, l);
    return c;
  },
  async excluir(id) { gravar(CHAVE, (await this.listar()).filter((x) => x.id !== id)); },
  async restaurar() { gravar(CHAVE, exemplos()); }
};

/* ---------- Estado ---------- */
const estado = { eu: null, q: '', area: '', origem: '', resp: '', bloco: 'todos', lista: [] };

/* ---------- Aviso rápido ---------- */
let timerAviso;
function aviso(msg) {
  let el = $('.aviso');
  if (!el) { el = document.createElement('div'); el.className = 'aviso'; el.setAttribute('role', 'status'); document.body.appendChild(el); }
  el.textContent = msg;
  clearTimeout(timerAviso);
  timerAviso = setTimeout(() => el.remove(), 2600);
}

/* ---------- Janela (modal) ---------- */
const camada = $('#camada');
function abrirJanela(html, aoAbrir) {
  camada.innerHTML = `<div class="fundo" id="fundo"><div class="janela" role="dialog" aria-modal="true">${html}</div></div>`;
  document.body.style.overflow = 'hidden';
  $('#fundo').addEventListener('click', (e) => { if (e.target.id === 'fundo') fecharJanela(); });
  camada.querySelectorAll('[data-fechar]').forEach((b) => b.addEventListener('click', fecharJanela));
  if (aoAbrir) aoAbrir($('.janela', camada));
}
function fecharJanela() { camada.innerHTML = ''; document.body.style.overflow = ''; }
document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && camada.innerHTML) fecharJanela(); });

/* ---------- Login ---------- */
function nomeDoEmail(email) {
  const local = norm(email.split('@')[0]);
  if (local.includes('adrielly')) return 'Adrielly Sousa';
  if (local.includes('paulo')) return 'Paulo Ramalho';
  if (local.includes('aluisio')) return 'Aluísio Holanda';
  const p = local.replace(/\d+/g, ' ').split(/[._\-\s]+/).filter(Boolean).slice(0, 2);
  return p.map((w) => w[0].toUpperCase() + w.slice(1)).join(' ') || 'Usuário';
}
$('#form-login').addEventListener('submit', (e) => {
  e.preventDefault();
  const email = $('#login-email').value.trim();
  const senha = $('#login-senha').value;
  const erro = $('#login-erro');
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || !senha) {
    erro.textContent = 'Informe um e-mail válido e a senha.';
    erro.classList.remove('oculto');
    return;
  }
  erro.classList.add('oculto');
  estado.eu = { nome: nomeDoEmail(email), email };
  gravar(CHAVE_SESSAO, estado.eu);
  entrar();
});
$('#sair').addEventListener('click', () => {
  gravar(CHAVE_SESSAO, null);
  estado.eu = null;
  $('#tela-app').classList.add('oculto');
  $('#tela-login').classList.remove('oculto');
  $('#login-senha').value = '';
});

function entrar() {
  $('#tela-login').classList.add('oculto');
  $('#tela-app').classList.remove('oculto');
  $('#eu-nome').textContent = estado.eu.nome;
  $('#eu-email').textContent = estado.eu.email;
  $('#eu-av').textContent = $('#eu-av2').textContent = iniciais(estado.eu.nome);
  rota();
}

/* ---------- Menu e rotas ---------- */
const app = $('#tela-app');
function desenharMenu(atual) {
  $('#menu').innerHTML = MENU.map((g) =>
    (g.grupo ? `<div class="grupo">${esc(g.grupo)}</div>` : '') +
    g.itens.map((it) => `<a class="item${it.id === atual ? ' ativo' : ''}" href="#${it.id}"${it.id === atual ? ' aria-current="page"' : ''}>${icone(it.ic)}${esc(it.nome)}${it.etapa ? `<em>${esc(it.etapa)}</em>` : ''}</a>`).join('')
  ).join('');
}
$('#menu').addEventListener('click', (e) => { if (e.target.closest('a')) app.classList.remove('menu-aberto'); });
$('#abrir-menu').addEventListener('click', () => app.classList.add('menu-aberto'));
app.addEventListener('click', (e) => { if (e.target === app) app.classList.remove('menu-aberto'); });
window.addEventListener('hashchange', () => { if (estado.eu) rota(); });

function rota() {
  const id = location.hash.slice(1) || 'clientes';
  const existe = MENU.some((g) => g.itens.some((i) => i.id === id));
  const atual = existe ? id : 'clientes';
  desenharMenu(atual);
  if (atual === 'clientes') telaClientes(); else telaFutura(atual);
  window.scrollTo(0, 0);
}

function telaFutura(id) {
  const [titulo, resumo, itens] = FUTURO[id];
  const etapa = MENU.flatMap((g) => g.itens).find((i) => i.id === id).etapa;
  $('#principal').innerHTML = `<div class="futuro"><small>Em construção · ${esc(etapa)}</small><h1>${esc(titulo)}</h1><p>${esc(resumo)}</p><ul>${itens.map((t) => `<li>${esc(t)}</li>`).join('')}</ul></div>`;
}

/* ---------- Tela de clientes ---------- */
function opcoes(lista, sel, vazio) {
  return (vazio ? `<option value="">${esc(vazio)}</option>` : '') +
    lista.map((o) => { const v = typeof o === 'string' ? o : o.id; const t = typeof o === 'string' ? o : (o.nome || o.curto); return `<option value="${esc(v)}"${v === sel ? ' selected' : ''}>${esc(t)}</option>`; }).join('');
}

async function telaClientes() {
  $('#principal').innerHTML = `
    <div class="cab"><div><h1>Clientes</h1><p>Cadastro de clientes do escritório.</p></div>
      <button class="bt ouro" id="novo" type="button">${icone('mais')}Novo cliente</button></div>
    <div class="ind" id="ind"></div>
    <div class="filtros">
      <div class="busca">${icone('busca')}<input class="in" id="f-q" type="search" placeholder="Buscar por nome, CPF, celular, cidade…" aria-label="Buscar cliente" value="${esc(estado.q)}"></div>
      <select class="in" id="f-area" aria-label="Filtrar por área">${opcoes(AREAS, estado.area, 'Área: todas')}</select>
      <select class="in" id="f-origem" aria-label="Filtrar por origem">${opcoes(ORIGENS, estado.origem, 'Origem: todas')}</select>
      <select class="in" id="f-resp" aria-label="Filtrar por responsável">${opcoes(RESP.map((r) => ({ id: r.id, nome: r.curto })), estado.resp, 'Advogado: todos')}</select>
      <button class="bt" id="limpar" type="button">Limpar</button>
    </div>
    <p class="contagem" id="contagem"></p>
    <div class="lista" id="lista"></div>`;
  $('#novo').addEventListener('click', () => formulario());
  $('#f-q').addEventListener('input', (e) => { estado.q = e.target.value; atualizarLista(); });
  $('#f-area').addEventListener('change', (e) => { estado.area = e.target.value; atualizarLista(); });
  $('#f-origem').addEventListener('change', (e) => { estado.origem = e.target.value; atualizarLista(); });
  $('#f-resp').addEventListener('change', (e) => { estado.resp = e.target.value; atualizarLista(); });
  $('#limpar').addEventListener('click', () => { Object.assign(estado, { q: '', area: '', origem: '', resp: '', bloco: 'todos' }); telaClientes(); });
  $('#ind').addEventListener('click', (e) => { const b = e.target.closest('button'); if (b) { estado.bloco = estado.bloco === b.dataset.b && b.dataset.b !== 'todos' ? 'todos' : b.dataset.b; atualizarLista(); } });
  $('#lista').addEventListener('click', (e) => { const c = e.target.closest('[data-id]'); if (c) ficha(c.dataset.id); });
  estado.lista = await dados.listar();
  atualizarLista();
}

const incompleto = (c) => !so(c.doc) || !so(c.celular);
const BLOCOS = [
  { b: 'todos', t: 'Todos', f: () => true, d: (n) => n === 1 ? 'cliente cadastrado' : 'clientes cadastrados' },
  { b: 'novos', t: 'Novos em 30 dias', f: (c) => Date.now() - new Date(c.criadoEm) <= 30 * 86400000, d: () => 'cadastrados no último mês' },
  { b: 'google', t: 'Vieram do Google Ads', f: (c) => c.origem === 'Google Ads', d: () => 'origem: anúncio' },
  { b: 'incompleto', t: 'Cadastro incompleto', f: incompleto, d: () => 'sem CPF/CNPJ ou celular' }
];

function atualizarLista() {
  const L = estado.lista;
  $('#ind').innerHTML = BLOCOS.map((x) => { const n = L.filter(x.f).length; return `<button type="button" data-b="${x.b}" class="${estado.bloco === x.b ? 'sel' : ''}" aria-pressed="${estado.bloco === x.b}"><span>${x.t}</span><b>${n}</b><small>${x.d(n)}</small></button>`; }).join('');
  const bloco = BLOCOS.find((x) => x.b === estado.bloco) || BLOCOS[0];
  const q = norm(estado.q.trim());
  const qd = so(estado.q);
  const vis = L.filter((c) => bloco.f(c)
    && (!estado.area || c.areas.includes(estado.area))
    && (!estado.origem || c.origem === estado.origem)
    && (!estado.resp || c.responsavel === estado.resp)
    && (!q || norm([c.nome, c.email, c.cidade, c.representante].join(' ')).includes(q) || (qd.length >= 3 && (so(c.doc).includes(qd) || so(c.celular).includes(qd)))));
  $('#contagem').textContent = vis.length === L.length ? `${L.length} clientes` : `${vis.length} de ${L.length} clientes`;
  $('#lista').innerHTML = vis.length ? vis.map(cartao).join('') : `<div class="vazio">${L.length ? 'Nenhum cliente com esses filtros.' : 'Nenhum cliente cadastrado ainda. Toque em “Novo cliente”.'}</div>`;
}

function cartao(c) {
  const sub = [c.doc ? fmtDoc(c.doc, c.tipo) : (c.tipo === 'PJ' ? 'sem CNPJ' : 'sem CPF'), c.cidade && `${c.cidade}/${c.uf}`].filter(Boolean).join(' · ');
  return `<button type="button" class="cli" data-id="${esc(c.id)}">
    <div class="cli-topo"><span class="av">${esc(iniciais(c.nome))}</span>
      <div class="cli-nome"><b>${esc(c.nome)}</b><small>${esc(sub)}</small></div>
      <span class="sit ${c.situacao === 'inativo' ? 'inativo' : 'ativo'}">${c.situacao === 'inativo' ? 'Inativo' : 'Ativo'}</span></div>
    <div class="etqs">${c.areas.map((a) => `<span class="etq ${esc(a)}">${esc(areaNome(a))}</span>`).join('')}${c.origem ? `<span class="etq origem">${esc(c.origem)}</span>` : ''}${incompleto(c) ? '<span class="etq incompleto">Cadastro incompleto</span>' : ''}</div>
    <div class="cli-pe"><span>${esc(c.celular ? fmtTel(c.celular) : 'sem celular')}</span><span>Resp.: ${esc(resp(c.responsavel).curto)}</span><span>desde ${esc(dataBR(c.criadoEm))}</span></div>
  </button>`;
}

/* ---------- Ficha do cliente ---------- */
function linha(rot, val) { return `<div><dt>${esc(rot)}</dt><dd${val ? '' : ' class="nada"'}>${val ? esc(val) : 'não informado'}</dd></div>`; }

function ficha(id) {
  const c = estado.lista.find((x) => x.id === id);
  if (!c) return;
  const end = [[c.logradouro, c.numero].filter(Boolean).join(', '), c.complemento, c.bairro, c.cidade && `${c.cidade}/${c.uf}`, c.cep && 'CEP ' + fmtCEP(c.cep)].filter(Boolean).join(' · ');
  const id_ = idade(c.nascimento);
  const pessoais = c.tipo === 'PJ'
    ? linha('Representante legal', c.representante) + linha('CPF do representante', c.repCpf && fmtCPF(c.repCpf))
    : linha('Nascimento', c.nascimento && `${dataBR(c.nascimento)}${id_ !== null ? ` (${id_} anos)` : ''}`) + linha('Estado civil', c.estadoCivil) + linha('Nacionalidade', c.nacionalidade) + linha('Profissão', c.profissao) + linha('RG', c.rg) + linha('Benefício do INSS (NB)', c.nb);
  const wa = so(c.celular);
  abrirJanela(`
    <div class="jan-cab"><div><small>Cliente desde ${esc(dataBR(c.criadoEm))} · ${c.responsavel ? 'Resp.: ' + esc(resp(c.responsavel).nome) : 'Sem responsável'}</small><h2>${esc(c.nome)}</h2>
      <p>${esc(c.doc ? (c.tipo === 'PJ' ? 'CNPJ ' : 'CPF ') + fmtDoc(c.doc, c.tipo) : (c.tipo === 'PJ' ? 'Sem CNPJ' : 'Sem CPF'))}</p></div>
      <button class="fechar" type="button" data-fechar aria-label="Fechar"><svg width="20" height="20"><use href="#i-x"/></svg></button></div>
    <div class="jan-corpo"><div class="ficha">
      <div class="etqs">${c.areas.map((a) => `<span class="etq ${esc(a)}">${esc(areaNome(a))}</span>`).join('')}<span class="etq origem">Origem: ${esc(c.origem || 'não informada')}</span><span class="sit ${c.situacao === 'inativo' ? 'inativo' : 'ativo'}">${c.situacao === 'inativo' ? 'Inativo' : 'Ativo'}</span></div>
      <div class="ficha-bloco"><h3>Contato</h3><dl>${linha('Celular / WhatsApp', c.celular && fmtTel(c.celular))}${linha('Outro telefone', c.telefone2 && fmtTel(c.telefone2))}${linha('E-mail', c.email)}</dl><dl style="margin-top:10px;grid-template-columns:minmax(0,1fr)">${linha('Endereço', end)}</dl></div>
      <div class="ficha-bloco"><h3>${c.tipo === 'PJ' ? 'Empresa' : 'Dados pessoais'}</h3><dl>${pessoais}</dl></div>
      <div class="ficha-bloco"><h3>Dados bancários</h3><dl>${linha('Banco', c.banco)}${linha('Agência e conta', [c.agencia, c.conta].filter(Boolean).join(' / '))}${linha('Tipo de conta', c.tipoConta)}${linha('Chave Pix', c.pix)}</dl></div>
      ${c.obs ? `<div class="ficha-bloco"><h3>Observações</h3><p style="margin:0;white-space:pre-wrap">${esc(c.obs)}</p></div>` : ''}
      <div class="ficha-bloco"><h3>Histórico</h3><ul class="hist">${c.historico.slice().reverse().map((h) => `<li><b>${esc(h.por)}</b> · ${esc(h.acao)}<br>${esc(dataHoraBR(h.em))}</li>`).join('')}</ul></div>
    </div></div>
    <div class="jan-pe" id="pe-ficha">
      <button class="bt perigo" type="button" id="excluir">Excluir</button>
      ${wa ? `<a class="bt" href="https://wa.me/55${esc(wa)}" target="_blank" rel="noopener">${icone('whats')}WhatsApp</a>` : ''}
      <button class="bt ouro" type="button" id="editar">Editar</button>
    </div>`, () => {
    $('#editar').addEventListener('click', () => formulario(c));
    $('#excluir').addEventListener('click', () => {
      $('#pe-ficha').innerHTML = `<div class="confirma"><span>Excluir <b>${esc(c.nome)}</b>? Não dá para desfazer.</span><button class="bt mini" type="button" id="nao">Cancelar</button><button class="bt mini perigo" type="button" id="sim">Excluir</button></div>`;
      $('#nao').addEventListener('click', () => ficha(c.id));
      $('#sim').addEventListener('click', async () => {
        await dados.excluir(c.id);
        estado.lista = await dados.listar();
        fecharJanela(); atualizarLista(); aviso('Cliente excluído');
      });
    });
  });
}

/* ---------- Formulário (novo / editar) ---------- */
const ABAS = [['dados', 'Dados'], ['contato', 'Contato e endereço'], ['mais', 'Mais dados'], ['banco', 'Bancário'], ['obs', 'Observações']];
const ROTULOS = { nome: 'nome', doc: 'CPF/CNPJ', nascimento: 'nascimento', responsavel: 'responsável', areas: 'áreas', origem: 'origem', situacao: 'situação', celular: 'celular', telefone2: 'outro telefone', email: 'e-mail', cep: 'CEP', logradouro: 'endereço', numero: 'número', complemento: 'complemento', bairro: 'bairro', cidade: 'cidade', uf: 'UF', estadoCivil: 'estado civil', nacionalidade: 'nacionalidade', profissao: 'profissão', rg: 'RG', nb: 'NB do INSS', representante: 'representante', repCpf: 'CPF do representante', banco: 'banco', agencia: 'agência', conta: 'conta', tipoConta: 'tipo de conta', pix: 'Pix', obs: 'observações', tipo: 'tipo de pessoa' };

function campo(id, rot, html, extra = '') { return `<div class="campo ${extra}" data-campo="${id}"><label for="c-${id}">${rot}</label>${html}<span class="msg-erro oculto"></span></div>`; }
function inp(id, v, attrs = '') { return `<input class="in" id="c-${id}" name="${id}" value="${esc(v)}" ${attrs}>`; }
function sel(id, lista, v, vazio) { return `<select class="in" id="c-${id}" name="${id}">${opcoes(lista, v, vazio)}</select>`; }

function formulario(c) {
  const novo = !c;
  const v = c || { tipo: 'PF', areas: [], situacao: 'ativo', responsavel: '', origem: '', nacionalidade: 'Brasileira', uf: 'PI' };
  const g = (k) => v[k] ?? '';
  abrirJanela(`
    <form id="form-cli" novalidate style="display:contents">
    <div class="jan-cab"><div><small>${novo ? 'Novo cliente' : 'Editar cliente'}</small><h2>${novo ? 'Cadastrar cliente' : esc(v.nome)}</h2>
      <p>Só o nome é obrigatório. O que faltar aparece como “cadastro incompleto”.</p></div>
      <button class="fechar" type="button" data-fechar aria-label="Fechar"><svg width="20" height="20"><use href="#i-x"/></svg></button></div>
    <div class="abas" role="tablist">${ABAS.map(([id, t], i) => `<button type="button" role="tab" data-aba="${id}" class="${i ? '' : 'sel'}" aria-selected="${!i}">${t}</button>`).join('')}</div>
    <div class="jan-corpo">
      <div class="grade" data-painel="dados">
        <div class="inteiro"><span class="rot">Tipo</span><div class="tipo" style="margin-top:6px">
          <label><input type="radio" name="tipo" value="PF"${g('tipo') !== 'PJ' ? ' checked' : ''}><span><b>Pessoa física</b><small>CPF</small></span></label>
          <label><input type="radio" name="tipo" value="PJ"${g('tipo') === 'PJ' ? ' checked' : ''}><span><b>Pessoa jurídica</b><small>CNPJ</small></span></label></div></div>
        ${campo('nome', '<span data-pf>Nome completo</span><span data-pj>Razão social</span> <i>*</i>', inp('nome', g('nome'), 'autocomplete="off" required'), 'inteiro')}
        ${campo('doc', '<span data-pf>CPF</span><span data-pj>CNPJ</span>', inp('doc', fmtDoc(g('doc'), g('tipo')), 'inputmode="numeric" data-mask="doc"'))}
        ${campo('nascimento', 'Data de nascimento', inp('nascimento', g('nascimento'), 'type="date"'), 'so-pf')}
        ${campo('responsavel', 'Advogado(a) responsável', sel('responsavel', RESP.map((r) => ({ id: r.id, nome: r.nome })), g('responsavel'), 'Escolha…'))}
        ${campo('origem', 'Como chegou ao escritório', sel('origem', ORIGENS, g('origem'), 'Escolha…'))}
        <div class="campo inteiro"><span class="rot">Áreas do caso</span><div class="chips">${AREAS.map((a) => `<label><input type="checkbox" name="areas" value="${a.id}"${v.areas.includes(a.id) ? ' checked' : ''}><span>${a.nome}</span></label>`).join('')}</div></div>
        ${campo('situacao', 'Situação', sel('situacao', [{ id: 'ativo', nome: 'Ativo' }, { id: 'inativo', nome: 'Inativo' }], g('situacao')))}
      </div>
      <div class="grade oculto" data-painel="contato">
        ${campo('celular', 'Celular / WhatsApp', inp('celular', fmtTel(g('celular')), 'type="tel" inputmode="tel" data-mask="tel" placeholder="(86) 99999-9999"'))}
        ${campo('telefone2', 'Outro telefone', inp('telefone2', fmtTel(g('telefone2')), 'type="tel" inputmode="tel" data-mask="tel"'))}
        ${campo('email', 'E-mail', inp('email', g('email'), 'type="email" inputmode="email" autocomplete="off"'), 'inteiro')}
        ${campo('cep', 'CEP', inp('cep', fmtCEP(g('cep')), 'inputmode="numeric" data-mask="cep" placeholder="00000-000"'))}
        ${campo('uf', 'UF', sel('uf', UFS, g('uf')))}
        ${campo('logradouro', 'Rua / avenida', inp('logradouro', g('logradouro')), 'inteiro')}
        ${campo('numero', 'Número', inp('numero', g('numero'), 'placeholder="s/n"'))}
        ${campo('complemento', 'Complemento', inp('complemento', g('complemento'), 'placeholder="Apto, quadra, lote…"'))}
        ${campo('bairro', 'Bairro', inp('bairro', g('bairro')))}
        ${campo('cidade', 'Cidade', inp('cidade', g('cidade')))}
      </div>
      <div class="grade oculto" data-painel="mais">
        <p class="dica inteiro">Estes dados vão preencher a procuração e o contrato automaticamente (etapa futura).</p>
        ${campo('estadoCivil', 'Estado civil', sel('estadoCivil', EST_CIVIL, g('estadoCivil'), 'Escolha…'), 'so-pf')}
        ${campo('nacionalidade', 'Nacionalidade', inp('nacionalidade', g('nacionalidade')), 'so-pf')}
        ${campo('profissao', 'Profissão', inp('profissao', g('profissao')), 'so-pf')}
        ${campo('rg', 'RG e órgão emissor', inp('rg', g('rg')), 'so-pf')}
        ${campo('nb', 'Benefício do INSS (NB)', inp('nb', g('nb'), 'inputmode="numeric" placeholder="000.000.000-0"'), 'so-pf')}
        ${campo('representante', 'Representante legal', inp('representante', g('representante')), 'so-pj inteiro')}
        ${campo('repCpf', 'CPF do representante', inp('repCpf', fmtCPF(g('repCpf')), 'inputmode="numeric" data-mask="cpf"'), 'so-pj')}
      </div>
      <div class="grade oculto" data-painel="banco">
        <p class="dica inteiro">Para repasse de valores ao cliente.</p>
        ${campo('banco', 'Banco', inp('banco', g('banco'), 'list="lista-bancos" autocomplete="off"') + `<datalist id="lista-bancos">${BANCOS.map((b) => `<option value="${esc(b)}">`).join('')}</datalist>`, 'inteiro')}
        ${campo('agencia', 'Agência', inp('agencia', g('agencia'), 'inputmode="numeric"'))}
        ${campo('conta', 'Conta com dígito', inp('conta', g('conta')))}
        ${campo('tipoConta', 'Tipo de conta', sel('tipoConta', ['Corrente', 'Poupança', 'Salário', 'Pagamento'], g('tipoConta'), 'Escolha…'))}
        ${campo('pix', 'Chave Pix', inp('pix', g('pix')))}
      </div>
      <div class="grade oculto" data-painel="obs">
        ${campo('obs', 'Observações', `<textarea class="in" id="c-obs" name="obs" placeholder="Resumo do caso, combinados, lembretes…">${esc(g('obs'))}</textarea>`, 'inteiro')}
      </div>
    </div>
    <div class="jan-pe"><button class="bt" type="button" data-fechar>Cancelar</button><button class="bt ouro" type="submit">Salvar</button></div>
    </form>`, (jan) => {
    const form = $('#form-cli', jan);
    const tipoAtual = () => form.elements.tipo.value;
    const aplicarTipo = () => {
      const pj = tipoAtual() === 'PJ';
      jan.querySelectorAll('[data-pf]').forEach((e) => e.classList.toggle('oculto', pj));
      jan.querySelectorAll('[data-pj]').forEach((e) => e.classList.toggle('oculto', !pj));
      jan.querySelectorAll('.so-pf').forEach((e) => e.classList.toggle('oculto', pj));
      jan.querySelectorAll('.so-pj').forEach((e) => e.classList.toggle('oculto', !pj));
      form.elements.doc.value = fmtDoc(form.elements.doc.value, tipoAtual());
    };
    form.querySelectorAll('input[name=tipo]').forEach((r) => r.addEventListener('change', aplicarTipo));
    aplicarTipo();

    const irAba = (id) => {
      jan.querySelectorAll('[data-aba]').forEach((b) => { b.classList.toggle('sel', b.dataset.aba === id); b.setAttribute('aria-selected', b.dataset.aba === id); });
      jan.querySelectorAll('[data-painel]').forEach((p) => p.classList.toggle('oculto', p.dataset.painel !== id));
      $('.jan-corpo', jan).scrollTop = 0;
    };
    jan.querySelectorAll('[data-aba]').forEach((b) => b.addEventListener('click', () => irAba(b.dataset.aba)));

    form.addEventListener('input', (e) => {
      const m = e.target.dataset.mask;
      if (!m) return;
      const f = { doc: (x) => fmtDoc(x, tipoAtual()), tel: fmtTel, cep: fmtCEP, cpf: fmtCPF }[m];
      e.target.value = f(e.target.value);
      if (m === 'cep' && so(e.target.value).length === 8) buscarCEP(form, so(e.target.value));
    });
    if (novo) setTimeout(() => form.elements.nome.focus(), 50);

    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      jan.querySelectorAll('.erro').forEach((x) => x.classList.remove('erro'));
      jan.querySelectorAll('.campo .msg-erro').forEach((x) => x.classList.add('oculto'));
      jan.querySelectorAll('.tem-erro').forEach((x) => x.classList.remove('tem-erro'));
      const fd = new FormData(form);
      const n = { ...(c || {}) };
      for (const k of Object.keys(ROTULOS)) if (k !== 'areas') n[k] = String(fd.get(k) ?? '').trim();
      n.areas = fd.getAll('areas');
      ['doc', 'celular', 'telefone2', 'cep', 'repCpf'].forEach((k) => { n[k] = so(n[k]); });
      if (n.tipo === 'PJ') ['nascimento', 'estadoCivil', 'nacionalidade', 'profissao', 'rg', 'nb'].forEach((k) => { n[k] = ''; });
      else ['representante', 'repCpf'].forEach((k) => { n[k] = ''; });

      const erros = [];
      if (!n.nome) erros.push(['nome', 'Informe o nome.']);
      if (n.doc && !(n.tipo === 'PJ' ? cnpjValido(n.doc) : cpfValido(n.doc))) erros.push(['doc', n.tipo === 'PJ' ? 'CNPJ inválido. Confira os números.' : 'CPF inválido. Confira os números.']);
      if (n.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(n.email)) erros.push(['email', 'E-mail inválido.']);
      if (n.celular && n.celular.length < 10) erros.push(['celular', 'Celular incompleto: DDD + número.']);
      if (n.repCpf && !cpfValido(n.repCpf)) erros.push(['repCpf', 'CPF inválido.']);
      if (erros.length) {
        erros.forEach(([k, msg]) => {
          const box = jan.querySelector(`[data-campo="${k}"]`);
          box.querySelector('.in').classList.add('erro');
          const s = box.querySelector('.msg-erro'); s.textContent = msg; s.classList.remove('oculto');
          const aba = box.closest('[data-painel]').dataset.painel;
          jan.querySelector(`[data-aba="${aba}"]`).classList.add('tem-erro');
        });
        irAba(jan.querySelector(`[data-campo="${erros[0][0]}"]`).closest('[data-painel]').dataset.painel);
        jan.querySelector(`[data-campo="${erros[0][0]}"] .in`).focus();
        return;
      }
      const agora = new Date().toISOString();
      const quem = estado.eu.nome;
      if (novo) {
        n.id = 'c' + Date.now().toString(36);
        n.criadoEm = agora;
        n.historico = [{ em: agora, por: quem, acao: 'Cadastrou o cliente' }];
      } else {
        const mud = Object.keys(ROTULOS).filter((k) => JSON.stringify(c[k] ?? '') !== JSON.stringify(n[k] ?? ''));
        if (!mud.length) { fecharJanela(); return; }
        n.historico = [...(c.historico || []), { em: agora, por: quem, acao: 'Alterou ' + mud.map((k) => ROTULOS[k]).join(', ') }];
      }
      await dados.salvar(n);
      estado.lista = await dados.listar();
      fecharJanela();
      atualizarLista();
      aviso(novo ? 'Cliente cadastrado' : 'Alterações salvas');
    });
  });
}

/* Preenche o endereço pelo CEP (ViaCEP). Se a consulta falhar, nada muda. */
async function buscarCEP(form, cep) {
  try {
    const r = await fetch(`https://viacep.com.br/ws/${cep}/json/`);
    const j = await r.json();
    if (j.erro) return;
    const por = { logradouro: j.logradouro, bairro: j.bairro, cidade: j.localidade, uf: j.uf };
    for (const [k, val] of Object.entries(por)) if (val && !form.elements[k].value) form.elements[k].value = val;
    if (j.uf) form.elements.uf.value = j.uf;
  } catch (e) { /* sem internet ou bloqueado: preenche à mão */ }
}

/* ---------- Restaurar exemplos ---------- */
$('#restaurar').addEventListener('click', () => {
  abrirJanela(`<div class="jan-cab"><div><small>Versão de teste</small><h2>Restaurar os clientes de exemplo?</h2><p>O que você cadastrou ou alterou neste teste será apagado deste aparelho.</p></div></div>
    <div class="jan-pe"><button class="bt" type="button" data-fechar>Cancelar</button><button class="bt ouro" type="button" id="ok-restaurar">Restaurar</button></div>`, () => {
    $('#ok-restaurar').addEventListener('click', async () => {
      await dados.restaurar();
      estado.lista = await dados.listar();
      fecharJanela();
      if (estado.eu) rota();
      aviso('Exemplos restaurados');
    });
  });
});

/* ---------- Início ---------- */
estado.eu = ler(CHAVE_SESSAO);
if (estado.eu) entrar();
}
