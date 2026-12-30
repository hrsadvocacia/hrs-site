"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { exigirPermissao } from "@/lib/sessao";
import { registrar } from "@/lib/auditoria";
import { paraCentavos, paraDecimal } from "@/lib/honorarios/dinheiro";
import { inicioDaSemana } from "@/lib/metas/trafego";

export interface EstadoMetas {
  erro?: string;
  ok?: string;
  campos?: Record<string, string>;
}

function centavos(texto: string): number | null {
  try {
    const c = paraCentavos(texto);
    return c >= 0 ? c : null;
  } catch {
    return null;
  }
}

const inteiro = (msg: string) =>
  z.coerce.number({ message: msg }).int(msg).min(0, msg).max(10_000, msg);

const esquemaSemana = z.object({
  dia: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Escolha um dia da semana."),
  contatos: inteiro("Informe um número inteiro."),
  contratos: inteiro("Informe um número inteiro."),
  observacoes: z.string().trim().max(500).optional(),
});

/** Lança (ou corrige) o resultado de uma semana. A semana é identificada pela segunda-feira. */
export async function salvarSemana(_a: EstadoMetas, dados: FormData): Promise<EstadoMetas> {
  const usuario = await exigirPermissao("financeiro", "criar");
  const analise = esquemaSemana.safeParse({
    dia: String(dados.get("dia") ?? ""),
    contatos: String(dados.get("contatos") ?? ""),
    contratos: String(dados.get("contratos") ?? ""),
    observacoes: String(dados.get("observacoes") ?? ""),
  });
  const investimento = centavos(String(dados.get("investimento") ?? ""));
  const campos: Record<string, string> = {};
  if (!analise.success) {
    for (const p of analise.error.issues) {
      const k = String(p.path[0] ?? "");
      if (k && !campos[k]) campos[k] = p.message;
    }
  }
  if (investimento === null) campos.investimento = "Informe o valor gasto, por exemplo 210,00.";
  if (!analise.success || investimento === null) return { erro: "Confira os campos destacados.", campos };
  const d = analise.data;
  if (d.contratos > d.contatos) {
    return { erro: "Confira os campos destacados.", campos: { contratos: "Não pode haver mais contratos que contatos." } };
  }

  const inicio = new Date(`${inicioDaSemana(d.dia)}T00:00:00Z`);
  const dadosSemana = {
    investimento: paraDecimal(investimento),
    contatos: d.contatos,
    contratos: d.contratos,
    observacoes: d.observacoes || null,
    registradoPorId: usuario.id,
  };
  const existente = await prisma.semanaTrafego.findUnique({ where: { inicio }, select: { id: true } });
  const semana = existente
    ? await prisma.semanaTrafego.update({ where: { id: existente.id }, data: dadosSemana, select: { id: true } })
    : await prisma.semanaTrafego.create({ data: { inicio, ...dadosSemana }, select: { id: true } });

  await registrar({
    usuarioId: usuario.id,
    usuarioEmail: usuario.email,
    acao: existente ? "ALTERACAO" : "CRIACAO",
    entidade: "semana_trafego",
    entidadeId: semana.id,
    descricao: existente ? "Resultado da semana de anúncios corrigido" : "Resultado da semana de anúncios lançado",
  });
  revalidatePath("/metas");
  return { ok: existente ? "Semana corrigida." : "Semana lançada." };
}

const esquemaMetas = z.object({
  contatosSemana: inteiro("Informe um número inteiro."),
  contratosMinimo: inteiro("Informe um número inteiro."),
  contratosMaximo: inteiro("Informe um número inteiro."),
  baseHonorarioMedio: z.string().trim().max(600).optional(),
});

/** Altera as metas. Só quem movimenta o financeiro (sócio, financeiro). */
export async function salvarMetas(_a: EstadoMetas, dados: FormData): Promise<EstadoMetas> {
  const usuario = await exigirPermissao("financeiro", "editar");
  const analise = esquemaMetas.safeParse({
    contatosSemana: String(dados.get("contatosSemana") ?? ""),
    contratosMinimo: String(dados.get("contratosMinimo") ?? ""),
    contratosMaximo: String(dados.get("contratosMaximo") ?? ""),
    baseHonorarioMedio: String(dados.get("baseHonorarioMedio") ?? ""),
  });
  const investimento = centavos(String(dados.get("investimentoSemanal") ?? ""));
  const honorario = centavos(String(dados.get("honorarioMedio") ?? ""));
  const campos: Record<string, string> = {};
  if (!analise.success) {
    for (const p of analise.error.issues) {
      const k = String(p.path[0] ?? "");
      if (k && !campos[k]) campos[k] = p.message;
    }
  }
  if (investimento === null) campos.investimentoSemanal = "Informe o valor, por exemplo 210,00.";
  if (honorario === null) campos.honorarioMedio = "Informe o valor, por exemplo 4.500,00.";
  if (!analise.success || investimento === null || honorario === null) {
    return { erro: "Confira os campos destacados.", campos };
  }
  const d = analise.data;
  if (d.contratosMaximo < d.contratosMinimo) {
    return { erro: "Confira os campos destacados.", campos: { contratosMaximo: "O máximo não pode ser menor que o mínimo." } };
  }

  const valores = {
    investimentoSemanal: paraDecimal(investimento),
    contatosSemana: d.contatosSemana,
    contratosMinimo: d.contratosMinimo,
    contratosMaximo: d.contratosMaximo,
    honorarioMedio: paraDecimal(honorario),
    baseHonorarioMedio: d.baseHonorarioMedio || null,
    alteradoPorId: usuario.id,
  };
  await prisma.metasTrafego.upsert({ where: { id: 1 }, update: valores, create: { id: 1, ...valores } });
  await registrar({
    usuarioId: usuario.id,
    usuarioEmail: usuario.email,
    acao: "ALTERACAO",
    entidade: "metas_trafego",
    entidadeId: "1",
    descricao: "Metas do tráfego alteradas",
    camposAlterados: Object.keys(valores).filter((k) => k !== "alteradoPorId"),
  });
  revalidatePath("/metas");
  return { ok: "Metas salvas." };
}

const esquemaMetaMensal = z.object({
  mes: z.string().regex(/^\d{4}-\d{2}$/, "Mês inválido."),
  contratosMeta: z.string().regex(/^\d{0,3}$/, "Informe um número inteiro.").optional(),
  observacao: z.string().trim().max(500).optional(),
});

/** Meta de receita do mês (sem trabalhista). Sócio ou financeiro. */
export async function salvarMetaMensal(_a: EstadoMetas, dados: FormData): Promise<EstadoMetas> {
  const usuario = await exigirPermissao("financeiro", "editar");
  const analise = esquemaMetaMensal.safeParse({
    mes: String(dados.get("mes") ?? ""),
    contratosMeta: String(dados.get("contratosMeta") ?? ""),
    observacao: String(dados.get("observacao") ?? ""),
  });
  const receita = centavos(String(dados.get("receitaMeta") ?? ""));
  if (!analise.success || receita === null) {
    return {
      erro: "Confira os campos destacados.",
      campos: {
        ...(receita === null ? { receitaMeta: "Informe o valor, por exemplo 3.600,00." } : {}),
        ...(analise.success ? {} : { contratosMeta: analise.error.issues[0]?.message ?? "Valor inválido." }),
      },
    };
  }
  const d = analise.data;
  const mes = new Date(`${d.mes}-01T00:00:00Z`);
  const valores = {
    receitaMeta: paraDecimal(receita),
    contratosMeta: d.contratosMeta ? Number(d.contratosMeta) : null,
    observacao: d.observacao || null,
    alteradoPorId: usuario.id,
  };
  await prisma.metaMensal.upsert({ where: { mes }, update: valores, create: { mes, ...valores } });
  await registrar({
    usuarioId: usuario.id,
    usuarioEmail: usuario.email,
    acao: "ALTERACAO",
    entidade: "meta_mensal",
    entidadeId: d.mes,
    descricao: `Meta do mês ${d.mes} alterada`,
  });
  revalidatePath("/metas/mes");
  return { ok: "Meta do mês salva." };
}
