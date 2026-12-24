/**
 * Metas do trafego pago — funcoes puras, para serem testaveis.
 *
 * Dinheiro circula em CENTAVOS inteiros (ver lib/honorarios/dinheiro.ts).
 * O "honorario esperado" multiplica contratos pelo honorario MEDIO, que e uma
 * estimativa: a tela sempre o chama assim, nunca de receita.
 */
import type { DataISO } from "../prazos/dias.ts";

export interface Metas {
  investimentoSemanalCentavos: number;
  contatosSemana: number;
  contratosMinimo: number;
  contratosMaximo: number;
  honorarioMedioCentavos: number;
}

export interface Semana {
  inicio: DataISO;
  investimentoCentavos: number;
  contatos: number;
  contratos: number;
}

export type Situacao = "acima" | "dentro" | "abaixo" | "sem-dados";

export interface ResultadoSemana {
  /** Contratos / contatos, de 0 a 1. Null sem contatos. */
  conversao: number | null;
  custoPorContatoCentavos: number | null;
  custoPorContratoCentavos: number | null;
  honorarioEsperadoCentavos: number;
  /** Honorario esperado / investimento. Null sem investimento. */
  retorno: number | null;
  situacaoContatos: Situacao;
  situacaoContratos: Situacao;
}

const DIA = 86_400_000;

/** Segunda-feira da semana que contem `dia` (semana de segunda a domingo). */
export function inicioDaSemana(dia: DataISO): DataISO {
  const t = Date.parse(`${dia}T00:00:00Z`);
  if (Number.isNaN(t)) throw new Error("Data inválida.");
  const diaSemana = new Date(t).getUTCDay(); // 0 = domingo
  const voltar = (diaSemana + 6) % 7;
  return new Date(t - voltar * DIA).toISOString().slice(0, 10);
}

/** Domingo que fecha a semana iniciada em `inicio`. */
export function fimDaSemana(inicio: DataISO): DataISO {
  return new Date(Date.parse(`${inicio}T00:00:00Z`) + 6 * DIA).toISOString().slice(0, 10);
}

/** As `quantas` segundas-feiras mais recentes ate a semana de `hoje`, da mais nova para a mais antiga. */
export function ultimasSemanas(hoje: DataISO, quantas: number): DataISO[] {
  const atual = Date.parse(`${inicioDaSemana(hoje)}T00:00:00Z`);
  return Array.from({ length: quantas }, (_, i) =>
    new Date(atual - i * 7 * DIA).toISOString().slice(0, 10),
  );
}

function situacao(valor: number, minimo: number, maximo: number): Situacao {
  if (valor > maximo) return "acima";
  if (valor >= minimo) return "dentro";
  return "abaixo";
}

export function avaliarSemana(semana: Semana, metas: Metas): ResultadoSemana {
  const { investimentoCentavos: inv, contatos, contratos } = semana;
  return {
    conversao: contatos > 0 ? contratos / contatos : null,
    custoPorContatoCentavos: contatos > 0 ? Math.round(inv / contatos) : null,
    custoPorContratoCentavos: contratos > 0 ? Math.round(inv / contratos) : null,
    honorarioEsperadoCentavos: contratos * metas.honorarioMedioCentavos,
    retorno: inv > 0 ? (contratos * metas.honorarioMedioCentavos) / inv : null,
    // Contatos: a meta e um numero so; chegar nele ja e "dentro".
    situacaoContatos: situacao(contatos, metas.contatosSemana, metas.contatosSemana),
    situacaoContratos: situacao(contratos, metas.contratosMinimo, metas.contratosMaximo),
  };
}

/** O que a meta promete numa semana: a conta que a tela mostra no topo. */
export function projecaoDaMeta(metas: Metas) {
  const contratosMedio = (metas.contratosMinimo + metas.contratosMaximo) / 2;
  const inv = metas.investimentoSemanalCentavos;
  return {
    conversaoMinima: metas.contatosSemana > 0 ? metas.contratosMinimo / metas.contatosSemana : null,
    conversaoMaxima: metas.contatosSemana > 0 ? metas.contratosMaximo / metas.contatosSemana : null,
    custoPorContatoCentavos: metas.contatosSemana > 0 ? Math.round(inv / metas.contatosSemana) : null,
    custoPorContratoCentavos: contratosMedio > 0 ? Math.round(inv / contratosMedio) : null,
    honorarioEsperadoMinimoCentavos: metas.contratosMinimo * metas.honorarioMedioCentavos,
    honorarioEsperadoMaximoCentavos: metas.contratosMaximo * metas.honorarioMedioCentavos,
    /** Quatro semanas: o mes que a reuniao dos socios acompanha. */
    honorarioEsperadoMesCentavos: Math.round(contratosMedio * 4 * metas.honorarioMedioCentavos),
  };
}

/** Soma de varias semanas, para o acumulado do periodo. */
export function somar(semanas: readonly Semana[]) {
  return semanas.reduce(
    (a, s) => ({
      investimentoCentavos: a.investimentoCentavos + s.investimentoCentavos,
      contatos: a.contatos + s.contatos,
      contratos: a.contratos + s.contratos,
    }),
    { investimentoCentavos: 0, contatos: 0, contratos: 0 },
  );
}

export function percentual(fracao: number | null): string {
  if (fracao === null) return "—";
  return `${Math.round(fracao * 100)}%`;
}
