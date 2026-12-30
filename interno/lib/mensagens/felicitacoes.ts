/**
 * Felicitações (aniversário e datas comemorativas).
 *
 * Só entram clientes que AUTORIZARAM receber felicitações (consentimento
 * gravado no cadastro). Mensagem de cortesia para quem não pediu é
 * publicidade ativa (Provimento 205/2021 da OAB) e tratamento de dado sem
 * base legal (LGPD art. 7, I). O sistema monta a lista e o texto; quem envia
 * é uma pessoa, um cliente por vez, pelo WhatsApp do escritório.
 */
import { domingoDePascoa } from "../feriados.ts";

export interface Aniversariante {
  id: string;
  nome: string;
  /** "aaaa-mm-dd" */
  nascimento: string;
}

export interface AniversarioProximo<T extends Aniversariante> {
  cliente: T;
  /** Data do aniversário neste ciclo, "aaaa-mm-dd". */
  data: string;
  /** 0 = hoje. */
  emDias: number;
}

const DIA_MS = 86_400_000;
const utc = (iso: string) => Date.parse(`${iso}T00:00:00Z`);
const paraIso = (ms: number) => new Date(ms).toISOString().slice(0, 10);

function bissexto(ano: number): boolean {
  return (ano % 4 === 0 && ano % 100 !== 0) || ano % 400 === 0;
}

/** Aniversário no ano dado. Quem nasceu em 29/02 comemora em 28/02 nos anos comuns. */
export function aniversarioNoAno(nascimento: string, ano: number): string {
  const [, m, d] = nascimento.split("-");
  if (m === "02" && d === "29" && !bissexto(ano)) return `${ano}-02-28`;
  return `${ano}-${m}-${d}`;
}

/** Aniversários de hoje até `dias` à frente, do mais próximo ao mais distante. */
export function aniversariosProximos<T extends Aniversariante>(
  clientes: readonly T[],
  hoje: string,
  dias: number,
): AniversarioProximo<T>[] {
  const ano = Number(hoje.slice(0, 4));
  const base = utc(hoje);
  const lista: AniversarioProximo<T>[] = [];
  for (const cliente of clientes) {
    for (const a of [ano, ano + 1]) {
      const data = aniversarioNoAno(cliente.nascimento, a);
      const emDias = Math.round((utc(data) - base) / DIA_MS);
      if (emDias >= 0 && emDias <= dias) {
        lista.push({ cliente, data, emDias });
        break;
      }
    }
  }
  return lista.sort((x, y) => x.emDias - y.emDias || x.cliente.nome.localeCompare(y.cliente.nome, "pt-BR"));
}

export interface DataComemorativa {
  data: string;
  nome: string;
  /** Preenche {{data_comemorativa}}: "um feliz Natal". */
  votos: string;
}

/**
 * Datas comemorativas do ano. Lista curta de propósito: datas que valem para
 * qualquer cliente. Dia das Mães, dos Pais e afins ficam de fora porque não
 * dá para saber a quem se aplicam.
 */
export function datasComemorativas(ano: number): DataComemorativa[] {
  const pascoa = paraIso(domingoDePascoa(ano).getTime());
  return [
    { data: `${ano}-01-01`, nome: "Ano-Novo", votos: "um feliz Ano-Novo" },
    { data: pascoa, nome: "Páscoa", votos: "uma feliz Páscoa" },
    { data: `${ano}-12-25`, nome: "Natal", votos: "um feliz Natal" },
  ].sort((a, b) => a.data.localeCompare(b.data));
}

/**
 * Próximas datas comemorativas dentro da janela. Começa `antecedencia` dias
 * antes da data, para dar tempo de enviar, e vai até a própria data.
 */
export function datasNaJanela(hoje: string, antecedencia: number): DataComemorativa[] {
  const ano = Number(hoje.slice(0, 4));
  const base = utc(hoje);
  return [...datasComemorativas(ano), ...datasComemorativas(ano + 1)].filter((d) => {
    const diff = (utc(d.data) - base) / DIA_MS;
    return diff >= 0 && diff <= antecedencia;
  });
}

export function primeiroNome(nome: string): string {
  const p = nome.trim().split(/\s+/)[0] ?? "";
  return p.charAt(0).toUpperCase() + p.slice(1).toLowerCase();
}

/**
 * Link do WhatsApp com o texto pronto. Só aceita celular brasileiro com DDD;
 * qualquer outro formato devolve null e a tela pede para corrigir o cadastro.
 */
export function linkWhatsapp(telefone: string, texto: string): string | null {
  let d = telefone.replace(/\D/g, "");
  if ((d.length === 12 || d.length === 13) && d.startsWith("55")) d = d.slice(2);
  // Celular antigo, sem o 9: só número que começa com 6 a 9 é celular.
  if (d.length === 10 && /[6-9]/.test(d[2]!)) d = `${d.slice(0, 2)}9${d.slice(2)}`;
  if (d.length !== 11 || d[2] !== "9") return null;
  return `https://wa.me/55${d}?text=${encodeURIComponent(texto)}`;
}

export const NOME_ESCRITORIO = "HRS Advocacia";

/** Textos padrão, criados como modelos na migração e editáveis em /mensagens. */
export const TEXTO_ANIVERSARIO =
  "Olá, {{primeiro_nome}}! Hoje é o seu dia, e toda a equipe do {{escritorio}} deseja a você um feliz aniversário, com saúde e paz. Um abraço!";
export const TEXTO_DATA_COMEMORATIVA =
  "Olá, {{primeiro_nome}}! Toda a equipe do {{escritorio}} deseja a você e à sua família {{data_comemorativa}}. Um abraço!";
