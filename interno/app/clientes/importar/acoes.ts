"use server";

import { randomUUID } from "node:crypto";
import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { exigirPermissao } from "@/lib/sessao";
import { registrar } from "@/lib/auditoria";
import { PREFIXO_DOCUMENTO_PENDENTE } from "@/lib/documentos";
import { analisarPlanilha, normalizarNome, type LinhaImportacao } from "@/lib/importacao/clientes";

/** A importação só grava se houver cópia de segurança gerada nas últimas 24 horas. */
const JANELA_COPIA_MS = 24 * 60 * 60 * 1000;
const ORIGEM = "Importação de planilha";

export interface LinhaPrevia extends LinhaImportacao {
  situacao: "nova" | "existe" | "erro";
  responsavelNome: string | null;
}

export interface EstadoImportacao {
  erro?: string;
  ok?: string;
  texto?: string;
  linhas?: LinhaPrevia[];
  copiaRecente?: boolean;
}

async function textoDoFormulario(dados: FormData): Promise<string> {
  const arquivo = dados.get("arquivo");
  if (arquivo instanceof File && arquivo.size > 0) {
    if (arquivo.size > 2_000_000) throw new Error("Arquivo grande demais (máximo de 2 MB).");
    return await arquivo.text();
  }
  return String(dados.get("texto") ?? "");
}

async function prever(texto: string): Promise<{ erro?: string; linhas: LinhaPrevia[] }> {
  const { linhas, erro } = analisarPlanilha(texto);
  if (erro) return { erro, linhas: [] };
  const [clientes, advogados] = await Promise.all([
    prisma.cliente.findMany({ select: { nome: true } }),
    prisma.usuario.findMany({ where: { ativo: true, perfil: { in: ["SOCIO", "ADVOGADO"] } }, select: { id: true, nome: true } }),
  ]);
  const existentes = new Set(clientes.map((c) => normalizarNome(c.nome)));
  return {
    linhas: linhas.map((l) => {
      const chave = normalizarNome(l.responsavel).split(" ")[0] ?? "";
      const adv = chave ? advogados.find((a) => normalizarNome(a.nome).split(" ").includes(chave)) : undefined;
      const avisos = [...l.avisos];
      if (l.responsavel && !adv) avisos.push(`Responsável "${l.responsavel}" não encontrado entre os advogados: fica sem responsável.`);
      return {
        ...l,
        avisos,
        responsavelNome: adv?.nome ?? null,
        responsavel: adv?.id ?? "",
        situacao: l.erro ? "erro" : existentes.has(normalizarNome(l.nome)) ? "existe" : "nova",
      };
    }),
  };
}

async function copiaRecente(): Promise<boolean> {
  const c = await prisma.copiaSeguranca.findFirst({
    where: { tipo: "GERADA", ok: true, criadoEm: { gte: new Date(Date.now() - JANELA_COPIA_MS) } },
    select: { id: true },
  });
  return Boolean(c);
}

export async function previaImportacao(_a: EstadoImportacao, dados: FormData): Promise<EstadoImportacao> {
  await exigirPermissao("relatorioSocio", "exportar");
  let texto: string;
  try {
    texto = await textoDoFormulario(dados);
  } catch (e) {
    return { erro: e instanceof Error ? e.message : "Não consegui ler o arquivo." };
  }
  const { erro, linhas } = await prever(texto);
  if (erro) return { erro };
  return { texto, linhas, copiaRecente: await copiaRecente() };
}

export async function confirmarImportacao(_a: EstadoImportacao, dados: FormData): Promise<EstadoImportacao> {
  const usuario = await exigirPermissao("relatorioSocio", "exportar");
  const texto = String(dados.get("texto") ?? "");
  if (!(await copiaRecente())) {
    return { erro: "Gere uma cópia de segurança antes de importar (a última tem mais de 24 horas ou não existe).", texto };
  }
  const { erro, linhas } = await prever(texto);
  if (erro) return { erro };
  const novas = linhas.filter((l) => l.situacao === "nova");
  if (novas.length === 0) return { erro: "Nenhum cliente novo para importar.", texto, linhas, copiaRecente: true };

  const lote = await prisma.$transaction(async (tx) => {
    const importacao = await tx.importacaoClientes.create({
      data: { quantidade: novas.length, origem: ORIGEM, criadoPorId: usuario.id },
      select: { id: true },
    });
    for (const l of novas) {
      await tx.cliente.create({
        data: {
          tipoPessoa: l.tipoPessoa,
          nome: l.nome,
          cpfCnpj: `${PREFIXO_DOCUMENTO_PENDENTE}${randomUUID()}`,
          origem: "OUTRO",
          origemDetalhe: ORIGEM,
          unidadeResponsavel: l.unidade ?? usuario.unidade,
          areas: l.areas,
          advogadoResponsavelId: l.responsavel || null,
          observacoes: l.observacoes || null,
          importacaoId: importacao.id,
        },
      });
    }
    return importacao.id;
  });

  await registrar({
    usuarioId: usuario.id,
    usuarioEmail: usuario.email,
    acao: "CRIACAO",
    entidade: "importacao_clientes",
    entidadeId: lote,
    descricao: `Importação de ${novas.length} cliente(s) de planilha (${linhas.length - novas.length} linha(s) ignorada(s))`,
  });
  revalidatePath("/clientes");
  revalidatePath("/clientes/importar");
  return { ok: `${novas.length} cliente(s) importado(s). Os que já existiam ou tinham erro ficaram de fora.` };
}

/**
 * Desfaz um lote: apaga os clientes do lote que ainda não ganharam nada
 * (processo, contrato, caso, atendimento, documento, mensagem...). Os que já
 * foram usados ficam, e a tela diz quantos.
 */
export async function desfazerImportacao(dados: FormData): Promise<void> {
  const usuario = await exigirPermissao("relatorioSocio", "exportar");
  const id = String(dados.get("id") ?? "");
  const lote = await prisma.importacaoClientes.findUnique({ where: { id }, select: { id: true, desfeitaEm: true } });
  if (!lote || lote.desfeitaEm) return;

  const semUso = await prisma.cliente.findMany({
    where: {
      importacaoId: id,
      processos: { none: {} }, contratos: { none: {} }, atendimentos: { none: {} }, documentos: { none: {} },
      mensagens: { none: {} }, casos: { none: {} }, acessosPortal: { none: {} }, dadosSensiveis: { none: {} }, lead: null,
    },
    select: { id: true },
  });
  const ids = semUso.map((c) => c.id);
  await prisma.$transaction([
    prisma.contatoCliente.deleteMany({ where: { clienteId: { in: ids } } }),
    prisma.enderecoCliente.deleteMany({ where: { clienteId: { in: ids } } }),
    prisma.cliente.deleteMany({ where: { id: { in: ids } } }),
    prisma.importacaoClientes.update({ where: { id }, data: { desfeitaEm: new Date(), desfeitaPorId: usuario.id } }),
  ]);
  const restantes = await prisma.cliente.count({ where: { importacaoId: id } });
  await registrar({
    usuarioId: usuario.id,
    usuarioEmail: usuario.email,
    acao: "INATIVACAO",
    entidade: "importacao_clientes",
    entidadeId: id,
    descricao: `Importação desfeita: ${ids.length} cliente(s) apagado(s), ${restantes} mantido(s) por já estarem em uso`,
  });
  revalidatePath("/clientes");
  revalidatePath("/clientes/importar");
}
