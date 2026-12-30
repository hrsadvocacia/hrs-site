"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { exigirPermissao } from "@/lib/sessao";
import { registrar } from "@/lib/auditoria";

const ETAPAS = [
  "AGUARDANDO_DOCUMENTOS",
  "EM_ABERTO",
  "PROTOCOLAR",
  "PROTOCOLADO",
  "TRANSITO_JULGADO",
  "CUMPRIMENTO",
  "FINALIZADO",
] as const;
const AREAS = ["TRABALHISTA", "FAMILIA", "PREVIDENCIARIO", "IMOBILIARIO", "CIVEL", "EMPRESARIAL", "TRIBUTARIO", "CRIMINAL"] as const;

export interface EstadoCaso {
  erro?: string;
  campos?: Record<string, string>;
  valores?: Record<string, string>;
}

const esquemaCaso = z.object({
  clienteId: z.string().uuid("Escolha o cliente."),
  titulo: z.string().trim().min(3, "Descreva o caso em poucas palavras."),
  area: z.enum(AREAS).optional().or(z.literal("")),
  responsavelId: z.string().uuid("Escolha o responsável."),
  previsao: z.string().optional().or(z.literal("")),
  observacoes: z.string().trim().optional().or(z.literal("")),
  documentos: z.string().optional().or(z.literal("")),
});

/** So socio ou advogado ativo responde por um caso. */
async function responsavelValido(id: string): Promise<boolean> {
  const u = await prisma.usuario.findUnique({ where: { id }, select: { ativo: true, perfil: true } });
  return Boolean(u && u.ativo && (u.perfil === "SOCIO" || u.perfil === "ADVOGADO"));
}

export async function criarCaso(_anterior: EstadoCaso, dados: FormData): Promise<EstadoCaso> {
  const usuario = await exigirPermissao("processo", "criar");
  const bruto = Object.fromEntries(
    ["clienteId", "titulo", "area", "responsavelId", "previsao", "observacoes", "documentos"].map((c) => [
      c,
      String(dados.get(c) ?? "").trim(),
    ]),
  );
  const analise = esquemaCaso.safeParse(bruto);
  if (!analise.success) {
    const campos: Record<string, string> = {};
    for (const p of analise.error.issues) {
      const k = String(p.path[0] ?? "");
      if (k && !campos[k]) campos[k] = p.message;
    }
    return { erro: "Confira os campos destacados.", campos, valores: bruto };
  }
  const d = analise.data;
  if (!(await responsavelValido(d.responsavelId))) {
    return { erro: "Confira os campos destacados.", campos: { responsavelId: "Escolha um advogado ativo." }, valores: bruto };
  }
  const cliente = await prisma.cliente.findUnique({ where: { id: d.clienteId }, select: { id: true } });
  if (!cliente) return { erro: "Cliente não encontrado.", valores: bruto };

  // Um documento por linha; linhas vazias e repetidas sao ignoradas.
  const documentos = [...new Set((d.documentos ?? "").split("\n").map((l) => l.trim()).filter(Boolean))];

  const caso = await prisma.caso.create({
    data: {
      clienteId: d.clienteId,
      titulo: d.titulo,
      area: d.area || null,
      responsavelId: d.responsavelId,
      previsao: d.previsao ? new Date(d.previsao) : null,
      observacoes: d.observacoes || null,
      documentos: { create: documentos.map((nome) => ({ nome })) },
    },
    select: { id: true },
  });

  await registrar({
    usuarioId: usuario.id,
    usuarioEmail: usuario.email,
    acao: "CRIACAO",
    entidade: "caso",
    entidadeId: caso.id,
    descricao: "Caso criado no quadro",
  });

  revalidatePath("/casos");
  redirect(`/casos/${caso.id}`);
}

/** Muda a etapa (arrastar no quadro ou escolher na lista). */
export async function moverCaso(id: string, etapa: string): Promise<{ erro?: string }> {
  const usuario = await exigirPermissao("processo", "editar");
  if (!(ETAPAS as readonly string[]).includes(etapa)) return { erro: "Etapa inválida." };
  const antes = await prisma.caso.findUnique({ where: { id }, select: { etapa: true } });
  if (!antes) return { erro: "Caso não encontrado." };
  if (antes.etapa === etapa) return {};

  await prisma.caso.update({
    where: { id },
    data: { etapa: etapa as (typeof ETAPAS)[number], etapaDesde: new Date() },
  });
  await registrar({
    usuarioId: usuario.id,
    usuarioEmail: usuario.email,
    acao: "ALTERACAO",
    entidade: "caso",
    entidadeId: id,
    descricao: `Caso movido de ${antes.etapa} para ${etapa}`,
    camposAlterados: ["etapa"],
  });
  revalidatePath("/casos");
  revalidatePath(`/casos/${id}`);
  return {};
}

export async function moverCasoForm(dados: FormData): Promise<void> {
  await moverCaso(String(dados.get("id") ?? ""), String(dados.get("etapa") ?? ""));
}

export async function adicionarDocumento(dados: FormData): Promise<void> {
  const usuario = await exigirPermissao("processo", "editar");
  const casoId = String(dados.get("casoId") ?? "");
  const nome = String(dados.get("nome") ?? "").trim();
  if (!casoId || nome.length < 2) return;
  const doc = await prisma.casoDocumento.create({ data: { casoId, nome }, select: { id: true } });
  await registrar({
    usuarioId: usuario.id,
    usuarioEmail: usuario.email,
    acao: "ALTERACAO",
    entidade: "caso",
    entidadeId: casoId,
    descricao: `Documento ${doc.id} incluído na lista do caso`,
  });
  revalidatePath(`/casos/${casoId}`);
  revalidatePath("/casos");
}

export async function alternarDocumento(dados: FormData): Promise<void> {
  const usuario = await exigirPermissao("processo", "editar");
  const id = String(dados.get("id") ?? "");
  const doc = await prisma.casoDocumento.findUnique({ where: { id }, select: { casoId: true, recebido: true } });
  if (!doc) return;
  await prisma.casoDocumento.update({ where: { id }, data: { recebido: !doc.recebido } });
  await registrar({
    usuarioId: usuario.id,
    usuarioEmail: usuario.email,
    acao: "ALTERACAO",
    entidade: "caso",
    entidadeId: doc.casoId,
    descricao: `Documento ${id} marcado como ${doc.recebido ? "pendente" : "recebido"}`,
  });
  revalidatePath(`/casos/${doc.casoId}`);
  revalidatePath("/casos");
}

/** Liga o caso ao processo ja cadastrado (depois do protocolo). */
export async function vincularProcesso(dados: FormData): Promise<void> {
  const usuario = await exigirPermissao("processo", "editar");
  const casoId = String(dados.get("casoId") ?? "");
  const processoId = String(dados.get("processoId") ?? "");
  if (!casoId) return;
  if (processoId) {
    const ocupado = await prisma.caso.findFirst({ where: { processoId, NOT: { id: casoId } }, select: { id: true } });
    if (ocupado) return;
  }
  await prisma.caso.update({ where: { id: casoId }, data: { processoId: processoId || null } });
  await registrar({
    usuarioId: usuario.id,
    usuarioEmail: usuario.email,
    acao: "ALTERACAO",
    entidade: "caso",
    entidadeId: casoId,
    descricao: processoId ? "Caso ligado a processo" : "Caso desligado do processo",
    camposAlterados: ["processoId"],
  });
  revalidatePath(`/casos/${casoId}`);
}
