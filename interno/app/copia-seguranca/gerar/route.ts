import { NextResponse } from "next/server";
import { exigirPermissao } from "@/lib/sessao";
import { prisma } from "@/lib/prisma";
import { registrar } from "@/lib/auditoria";
import { cifrarCopia, conferirFrase, sha256 } from "@/lib/backup/formato";
import { lerBanco } from "@/lib/backup/banco";

export const maxDuration = 120;

function voltar(requisicao: Request, erro: string) {
  const url = new URL("/copia-seguranca", requisicao.url);
  url.searchParams.set("erro", erro);
  return NextResponse.redirect(url, 303);
}

/**
 * Gera a cópia cifrada e entrega para download. Só sócio. A frase chega no
 * corpo do POST, é usada para derivar a chave e é descartada: não vai para
 * banco, log nem auditoria.
 */
export async function POST(requisicao: Request) {
  const usuario = await exigirPermissao("relatorioSocio", "exportar");

  // Formulário de outro site não pode pedir uma cópia em nome do sócio.
  const origem = requisicao.headers.get("origin");
  if (!origem || new URL(origem).host !== new URL(requisicao.url).host) {
    return new NextResponse("Origem não permitida.", { status: 403 });
  }

  const form = await requisicao.formData();
  const frase = String(form.get("frase") ?? "");
  if (frase !== String(form.get("confirmacao") ?? "")) return voltar(requisicao, "As duas frases não são iguais.");
  const problema = conferirFrase(frase);
  if (problema) return voltar(requisicao, problema);

  const conteudo = await lerBanco(prisma);
  const arquivo = cifrarCopia(conteudo, frase);
  const tabelas = Object.keys(conteudo.tabelas).length;
  const linhas = Object.values(conteudo.tabelas).reduce((s, l) => s + l.length, 0);
  const hash = sha256(arquivo);

  const registro = await prisma.copiaSeguranca.create({
    data: { tipo: "GERADA", usuarioId: usuario.id, sha256: hash, bytes: arquivo.length, tabelas, linhas, ok: true },
    select: { id: true },
  });
  await registrar({
    usuarioId: usuario.id,
    usuarioEmail: usuario.email,
    acao: "EXPORTACAO",
    entidade: "copia_seguranca",
    entidadeId: registro.id,
    descricao: `Cópia de segurança cifrada gerada (${tabelas} tabelas, ${linhas} registros)`,
  });

  const dia = conteudo.geradoEm.slice(0, 10);
  return new NextResponse(new Uint8Array(arquivo), {
    headers: {
      "Content-Type": "application/octet-stream",
      "Content-Disposition": `attachment; filename="hrs-interno-copia-${dia}.hrsbkp"`,
      "Cache-Control": "no-store",
    },
  });
}
