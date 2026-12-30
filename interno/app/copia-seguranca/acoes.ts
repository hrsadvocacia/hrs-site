"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { exigirPermissao } from "@/lib/sessao";
import { registrar } from "@/lib/auditoria";
import { ArquivoInvalidoError, decifrarCopia, FraseInvalidaError, sha256 } from "@/lib/backup/formato";
import { testarRestauracao } from "@/lib/backup/banco";

export interface EstadoTeste {
  ok?: boolean;
  erro?: string;
  conferencias?: string[];
}

/**
 * Teste de restauração: abre a cópia com a frase, restaura num esquema à
 * parte dentro de uma transação, confere e desfaz. Registra o resultado.
 */
export async function testarCopia(_a: EstadoTeste, dados: FormData): Promise<EstadoTeste> {
  const usuario = await exigirPermissao("relatorioSocio", "exportar");
  const arquivo = dados.get("arquivo");
  const frase = String(dados.get("frase") ?? "");
  if (!(arquivo instanceof File) || arquivo.size === 0) return { erro: "Escolha o arquivo da cópia (.hrsbkp)." };
  if (!frase) return { erro: "Digite a frase da cópia." };

  const bytes = Buffer.from(await arquivo.arrayBuffer());
  const hash = sha256(bytes);
  let resultado: { ok: boolean; erro?: string; conferencias: string[]; tabelas: number; linhas: number };
  try {
    resultado = await testarRestauracao(prisma, decifrarCopia(bytes, frase));
  } catch (e) {
    if (e instanceof FraseInvalidaError || e instanceof ArquivoInvalidoError) {
      resultado = { ok: false, erro: e.message, conferencias: [], tabelas: 0, linhas: 0 };
    } else {
      throw e;
    }
  }

  const gerada = await prisma.copiaSeguranca.findFirst({ where: { tipo: "GERADA", sha256: hash }, select: { id: true } });
  const registro = await prisma.copiaSeguranca.create({
    data: {
      tipo: "RESTAURACAO_TESTADA", usuarioId: usuario.id, sha256: hash, bytes: bytes.length,
      tabelas: resultado.tabelas, linhas: resultado.linhas, ok: resultado.ok,
      detalhe: [resultado.erro, gerada ? null : "Arquivo não corresponde a nenhuma cópia gerada por este sistema."].filter(Boolean).join(" ") || null,
    },
    select: { id: true },
  });
  await registrar({
    usuarioId: usuario.id,
    usuarioEmail: usuario.email,
    acao: "LEITURA",
    entidade: "copia_seguranca",
    entidadeId: registro.id,
    descricao: `Teste de restauração da cópia de segurança: ${resultado.ok ? "passou" : "falhou"}`,
  });
  revalidatePath("/copia-seguranca");
  return { ok: resultado.ok, erro: resultado.erro, conferencias: resultado.conferencias };
}
