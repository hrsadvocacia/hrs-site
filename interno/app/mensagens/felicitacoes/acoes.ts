"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { exigirPermissao } from "@/lib/sessao";
import { registrar } from "@/lib/auditoria";
import { validarTexto } from "@/lib/mensagens/compliance";
import { renderizar } from "@/lib/mensagens/variaveis";
import { datasComemorativas, NOME_ESCRITORIO, primeiroNome } from "@/lib/mensagens/felicitacoes";

/**
 * Registra que uma felicitacao foi enviada pelo WhatsApp do escritorio.
 * Confere de novo, no servidor, o consentimento do cliente e o texto final.
 */
export async function marcarFelicitacao(dados: FormData): Promise<void> {
  const usuario = await exigirPermissao("atendimento", "criar");
  const clienteId = String(dados.get("clienteId") ?? "");
  const templateId = String(dados.get("templateId") ?? "");
  const dataComemorativa = String(dados.get("data") ?? "");

  const [cliente, template] = await Promise.all([
    prisma.cliente.findUnique({
      where: { id: clienteId },
      select: { id: true, nome: true, ativo: true, aceitaFelicitacoes: true, contatos: { where: { tipo: "WHATSAPP", autorizaContato: true }, select: { valor: true }, take: 1 } },
    }),
    prisma.templateMensagem.findUnique({ where: { id: templateId } }),
  ]);
  if (!cliente || !cliente.ativo || !cliente.aceitaFelicitacoes) throw new Error("Cliente sem autorização para felicitações.");
  if (!template || !template.ativo || !template.validadoEm) throw new Error("Modelo de mensagem indisponível.");
  if (template.categoria !== "ANIVERSARIO" && template.categoria !== "DATA_COMEMORATIVA") throw new Error("Modelo não é de felicitação.");
  const whatsapp = cliente.contatos[0]?.valor;
  if (!whatsapp) throw new Error("Cliente sem WhatsApp autorizado.");

  const variaveis: Record<string, string> = { primeiro_nome: primeiroNome(cliente.nome), nome: cliente.nome, escritorio: NOME_ESCRITORIO };
  if (template.categoria === "DATA_COMEMORATIVA") {
    const ano = Number(dataComemorativa.slice(0, 4));
    const data = datasComemorativas(ano).find((d) => d.data === dataComemorativa);
    if (!data) throw new Error("Data comemorativa desconhecida.");
    variaveis.data_comemorativa = data.votos;
  }
  const corpo = renderizar(template.corpo, variaveis);
  if (validarTexto(corpo).length > 0) throw new Error("O texto final contém conteúdo vedado.");

  const envio = await prisma.envioMensagem.create({
    data: {
      templateId, clienteId, canal: "WHATSAPP", destinatario: whatsapp, variaveis,
      status: "ENVIADO", enviadoEm: new Date(), enviadoPorId: usuario.id,
    },
    select: { id: true },
  });
  await registrar({
    usuarioId: usuario.id,
    usuarioEmail: usuario.email,
    acao: "CRIACAO",
    entidade: "envio_mensagem",
    entidadeId: envio.id,
    descricao: `Felicitação registrada como enviada (${template.categoria === "ANIVERSARIO" ? "aniversário" : "data comemorativa"})`,
  });
  revalidatePath("/mensagens/felicitacoes");
}
