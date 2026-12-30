/**
 * Leitura do banco para a cópia e teste de restauração.
 *
 * O teste restaura a cópia DENTRO de uma transação, num esquema à parte
 * (restauracao_teste), confere e desfaz tudo no fim: o banco de produção não
 * muda. O que ele prova:
 *   1. a frase abre o arquivo e o arquivo não foi alterado;
 *   2. a cópia é desta versão do sistema (mesmas migrações);
 *   3. toda linha volta para a sua tabela, com os mesmos tipos, restrições e
 *      índices únicos de produção;
 *   4. as chaves estrangeiras fecham (nenhum registro órfão);
 *   5. a chave de criptografia de hoje abre o dado cifrado da cópia (o 2FA
 *      de quem tem 2FA), ou seja, a cópia serve para entrar no sistema.
 */
import type { PrismaClient } from "@/generated/prisma/client";
import { decifrar } from "../cripto.ts";
import { identificador, ordemDeInsercao, type ConteudoCopia } from "./formato.ts";

type Tx = Pick<PrismaClient, "$queryRawUnsafe" | "$executeRawUnsafe">;

const ESQUEMA_TESTE = "restauracao_teste";

export async function tabelasDoBanco(tx: Tx): Promise<string[]> {
  const linhas = await tx.$queryRawUnsafe<{ nome: string }[]>(
    `SELECT table_name AS nome FROM information_schema.tables
     WHERE table_schema = 'public' AND table_type = 'BASE TABLE' AND table_name <> '_prisma_migrations'
     ORDER BY table_name`,
  );
  return linhas.map((l) => l.nome);
}

export async function migracoesAplicadas(tx: Tx): Promise<string[]> {
  const linhas = await tx.$queryRawUnsafe<{ nome: string }[]>(
    `SELECT migration_name AS nome FROM _prisma_migrations
     WHERE finished_at IS NOT NULL AND rolled_back_at IS NULL ORDER BY migration_name`,
  );
  return linhas.map((l) => l.nome);
}

export async function chavesEstrangeiras(tx: Tx): Promise<{ tabela: string; referencia: string; nome: string; definicao: string }[]> {
  return tx.$queryRawUnsafe(
    `SELECT c.conrelid::regclass::text AS tabela, c.confrelid::regclass::text AS referencia,
            c.conname AS nome, pg_get_constraintdef(c.oid) AS definicao
     FROM pg_constraint c JOIN pg_namespace n ON n.oid = c.connamespace
     WHERE c.contype = 'f' AND n.nspname = 'public' ORDER BY 1, 3`,
  );
}

/** Lê tudo numa transação só (foto consistente do banco). */
export async function lerBanco(prisma: PrismaClient): Promise<ConteudoCopia> {
  return prisma.$transaction(
    async (tx) => {
      const tabelas: Record<string, unknown[]> = {};
      for (const t of await tabelasDoBanco(tx)) {
        const [linha] = await tx.$queryRawUnsafe<{ j: string }[]>(
          `SELECT coalesce(json_agg(t), '[]'::json)::text AS j FROM public.${identificador(t)} t`,
        );
        tabelas[t] = JSON.parse(linha!.j) as unknown[];
      }
      return { formato: 1 as const, geradoEm: new Date().toISOString(), migracoes: await migracoesAplicadas(tx), tabelas };
    },
    { isolationLevel: "RepeatableRead", timeout: 120_000, maxWait: 30_000 },
  );
}

export interface ResultadoTeste {
  ok: boolean;
  tabelas: number;
  linhas: number;
  /** Uma linha por conferência, em português, sem dado de cliente. */
  conferencias: string[];
  erro?: string;
}

class Desfazer extends Error {}

function bytesDeJson(valor: unknown): Buffer | null {
  if (typeof valor !== "string" || !valor.startsWith("\\x")) return null;
  return Buffer.from(valor.slice(2), "hex");
}

export async function testarRestauracao(prisma: PrismaClient, copia: ConteudoCopia): Promise<ResultadoTeste> {
  const conferencias: string[] = [];
  const nomes = Object.keys(copia.tabelas);
  const linhas = nomes.reduce((s, t) => s + copia.tabelas[t]!.length, 0);
  const falha = (erro: string): ResultadoTeste => ({ ok: false, tabelas: nomes.length, linhas, conferencias, erro });

  conferencias.push(`Arquivo aberto com a frase: ${nomes.length} tabelas, ${linhas} registros, gerado em ${copia.geradoEm}.`);

  const atuais = await migracoesAplicadas(prisma);
  const daCopia = [...copia.migracoes].sort();
  if (JSON.stringify(atuais) !== JSON.stringify(daCopia)) {
    return falha(
      "A cópia é de outra versão do sistema (as migrações não batem). Gere uma cópia nova e teste de novo; " +
        "para restaurar uma cópia antiga, use o roteiro de docs/BACKUP.md.",
    );
  }
  conferencias.push(`Versão do sistema confere (${atuais.length} migrações).`);

  const tabelasAtuais = await tabelasDoBanco(prisma);
  const faltam = tabelasAtuais.filter((t) => !nomes.includes(t));
  const sobram = nomes.filter((t) => !tabelasAtuais.includes(t));
  if (faltam.length || sobram.length) {
    return falha(`As tabelas da cópia não batem com as do sistema (faltam: ${faltam.join(", ") || "nenhuma"}; sobram: ${sobram.join(", ") || "nenhuma"}).`);
  }

  try {
    await prisma.$transaction(
      async (tx) => {
        const fks = await chavesEstrangeiras(tx);
        await tx.$executeRawUnsafe(`CREATE SCHEMA ${ESQUEMA_TESTE}`);
        for (const t of ordemDeInsercao(nomes, fks)) {
          const id = identificador(t);
          await tx.$executeRawUnsafe(`CREATE TABLE ${ESQUEMA_TESTE}.${id} (LIKE public.${id} INCLUDING ALL)`);
          await tx.$executeRawUnsafe(
            `INSERT INTO ${ESQUEMA_TESTE}.${id} SELECT * FROM json_populate_recordset(NULL::public.${id}, $1::json)`,
            JSON.stringify(copia.tabelas[t]),
          );
          const [contagem] = await tx.$queryRawUnsafe<{ n: number }[]>(`SELECT count(*)::int AS n FROM ${ESQUEMA_TESTE}.${id}`);
          const n = contagem?.n ?? -1;
          if (n !== copia.tabelas[t]!.length) throw new Error(`A tabela ${t} voltou com ${n} de ${copia.tabelas[t]!.length} registros.`);
        }
        conferencias.push("Todos os registros voltaram para as suas tabelas, com os tipos, restrições e índices únicos de produção.");

        // pg_get_constraintdef escreve a tabela referenciada sem esquema; com o
        // search_path no esquema de teste, a chave passa a apontar para a cópia.
        await tx.$executeRawUnsafe(`SET LOCAL search_path TO ${ESQUEMA_TESTE}`);
        for (const fk of fks) {
          if (!/^[A-Za-z0-9_]+$/.test(fk.nome) || !/^FOREIGN KEY \(/.test(fk.definicao)) throw new Error("Chave estrangeira com definição inesperada.");
          await tx.$executeRawUnsafe(`ALTER TABLE ${identificador(fk.tabela)} ADD CONSTRAINT "${fk.nome}" ${fk.definicao}`);
        }
        conferencias.push(`As ${fks.length} chaves estrangeiras fecham: nenhum registro órfão.`);
        throw new Desfazer();
      },
      { timeout: 240_000, maxWait: 30_000 },
    );
  } catch (e) {
    if (!(e instanceof Desfazer)) {
      const texto = e instanceof Error ? e.message : String(e);
      const fk = /foreign key constraint "([A-Za-z0-9_]+)"/.exec(texto);
      const unica = /duplicate key value violates unique constraint "([A-Za-z0-9_]+)"/.exec(texto);
      if (fk) return falha(`A cópia tem registro órfão (chave ${fk[1]}): ela não restauraria inteira.`);
      if (unica) return falha(`A cópia tem registro repetido (índice ${unica[1]}): ela não restauraria inteira.`);
      return falha(texto.split("\n").filter(Boolean).pop() ?? texto);
    }
  }
  conferencias.push("O teste foi desfeito no fim: o banco de produção não mudou.");

  const usuarios = (copia.tabelas["usuario"] ?? []) as Array<Record<string, unknown>>;
  const com2fa = usuarios.filter((u) => u["totpSegredoCifrado"] && u["totpVersaoChave"]);
  if (com2fa.length === 0) {
    conferencias.push("Nenhuma conta com 2FA na cópia: a chave de criptografia não pôde ser conferida.");
  } else {
    try {
      for (const u of com2fa) {
        decifrar(bytesDeJson(u["totpSegredoCifrado"])!, `totp:${String(u["id"])}`, Number(u["totpVersaoChave"]));
      }
      conferencias.push(`A chave de criptografia de hoje abre o 2FA das ${com2fa.length} contas da cópia: dá para entrar no sistema com ela.`);
    } catch {
      return falha("A chave de criptografia de hoje NÃO abre o dado cifrado da cópia. Guarde a chave antiga junto com a cópia.");
    }
  }
  return { ok: true, tabelas: nomes.length, linhas, conferencias };
}
