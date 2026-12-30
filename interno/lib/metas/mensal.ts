/**
 * Painel do mês — funções puras.
 *
 * Regra da ata de 20/12/2026: as metas de janeiro a julho de 2027 NÃO contam
 * honorários trabalhistas; o trabalhista é acompanhado à parte. A área vem do
 * contrato. Recebimento sem contrato, ou de contrato sem área, entra na
 * receita do mês mas aparece separado, para alguém completar o cadastro.
 *
 * Fonte única de receita: lançamentos de honorários RECEBIDOS (o pagamento
 * de parcela já gera o lançamento). Provisão de êxito nunca conta.
 */

export interface Recebimento {
  valorCentavos: number;
  /** Área do contrato; null quando não há contrato ou área. */
  area: string | null;
  provisao: boolean;
}

export interface ContratoNovo {
  area: string | null;
  /** Tem dinheiro na assinatura: valor fixo, pró-labore ou mensalidade. */
  comEntrada: boolean;
  origemCliente: string;
}

export interface PainelMes {
  receitaSemTrabalhistaCentavos: number;
  receitaTrabalhistaCentavos: number;
  receitaSemAreaCentavos: number;
  metaCentavos: number | null;
  /** Receita sem trabalhista / meta, de 0 a 1+. */
  atingido: number | null;
  contratos: number;
  contratosTrabalhistas: number;
  contratosComEntrada: number;
  /** Percentual dos contratos novos que têm entrada (0 a 1). */
  percentualComEntrada: number | null;
  contratosGoogleAds: number;
  investimentoAnunciosCentavos: number;
  custoPorContratoAdsCentavos: number | null;
}

export function painelDoMes(
  recebimentos: readonly Recebimento[],
  contratos: readonly ContratoNovo[],
  investimentoAnunciosCentavos: number,
  metaCentavos: number | null,
): PainelMes {
  let semTrab = 0, trab = 0, semArea = 0;
  for (const r of recebimentos) {
    if (r.provisao) continue;
    if (r.area === "TRABALHISTA") trab += r.valorCentavos;
    else {
      semTrab += r.valorCentavos;
      if (r.area === null) semArea += r.valorCentavos;
    }
  }
  const comEntrada = contratos.filter((c) => c.comEntrada).length;
  const ads = contratos.filter((c) => c.origemCliente === "GOOGLE_ADS").length;
  return {
    receitaSemTrabalhistaCentavos: semTrab,
    receitaTrabalhistaCentavos: trab,
    receitaSemAreaCentavos: semArea,
    metaCentavos,
    atingido: metaCentavos ? semTrab / metaCentavos : null,
    contratos: contratos.length,
    contratosTrabalhistas: contratos.filter((c) => c.area === "TRABALHISTA").length,
    contratosComEntrada: comEntrada,
    percentualComEntrada: contratos.length ? comEntrada / contratos.length : null,
    contratosGoogleAds: ads,
    investimentoAnunciosCentavos,
    custoPorContratoAdsCentavos: ads ? Math.round(investimentoAnunciosCentavos / ads) : null,
  };
}

/** "aaaa-mm" do mês de uma data ISO. */
export const mesDe = (dataIso: string) => dataIso.slice(0, 7);

/** Primeiro dia e primeiro dia do mês seguinte, "aaaa-mm-dd". */
export function limitesDoMes(mes: string): { inicio: string; fim: string } {
  const [a, m] = mes.split("-").map(Number) as [number, number];
  const prox = m === 12 ? `${a + 1}-01` : `${a}-${String(m + 1).padStart(2, "0")}`;
  return { inicio: `${mes}-01`, fim: `${prox}-01` };
}

export function mesAnterior(mes: string): string {
  const [a, m] = mes.split("-").map(Number) as [number, number];
  return m === 1 ? `${a - 1}-12` : `${a}-${String(m - 1).padStart(2, "0")}`;
}

export function mesSeguinte(mes: string): string {
  return limitesDoMes(mes).fim.slice(0, 7);
}

/** A semana de anúncio conta no mês da sua segunda-feira. */
export function semanaNoMes(segunda: string, mes: string): boolean {
  return mesDe(segunda) === mes;
}
