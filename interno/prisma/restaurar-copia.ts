/**
 * Restauração de verdade de uma cópia de segurança (desastre).
 *
 * Uso, num banco NOVO e vazio (por exemplo, um branch novo no Neon):
 *   1. DATABASE_URL apontando para o banco novo no .env
 *   2. npx prisma migrate deploy
 *   3. npx tsx prisma/restaurar-copia.ts caminho/da/copia.hrsbkp
 *      (a frase é pedida no terminal e não aparece na tela)
 *
 * O script recusa banco que já tenha contas de usuário. Apaga só as linhas
 * que as próprias migrações criam (metas padrão), restaura tudo numa
 * transação e confere a contagem de cada tabela. Os gatilhos de regra de
 * negócio ficam desligados durante a carga (a cópia já passou por eles);
 * as chaves estrangeiras continuam valendo.
 */
import "dotenv/config";
import { readFileSync } from "node:fs";
import { createInterface } from "node:readline";
import { Writable } from "node:stream";
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "../generated/prisma/client.ts";
import { decifrarCopia, identificador, ordemDeInsercao } from "../lib/backup/formato.ts";
import { chavesEstrangeiras, migracoesAplicadas, tabelasDoBanco } from "../lib/backup/banco.ts";

async function perguntarFrase(): Promise<string> {
  if (process.env["FRASE_COPIA"]) return process.env["FRASE_COPIA"];
  let mudo = false;
  const saida = new Writable({ write(pedaco, _c, fim) { if (!mudo) process.stdout.write(pedaco); fim(); } });
  const rl = createInterface({ input: process.stdin, output: saida, terminal: true });
  return new Promise((resolve) => {
    rl.question("Frase da cópia: ", (r) => { rl.close(); process.stdout.write("\n"); resolve(r); });
    mudo = true;
  });
}

async function main() {
  const caminho = process.argv[2];
  if (!caminho) throw new Error("Informe o arquivo: npx tsx prisma/restaurar-copia.ts copia.hrsbkp");
  const copia = decifrarCopia(readFileSync(caminho), await perguntarFrase());
  const prisma = new PrismaClient({ adapter: new PrismaPg({ connectionString: process.env["DATABASE_URL"]! }) });
  try {
    const migracoes = await migracoesAplicadas(prisma);
    if (JSON.stringify(migracoes) !== JSON.stringify([...copia.migracoes].sort())) {
      throw new Error(
        "As migrações do banco novo não são as da cópia. Faça checkout do código da data da cópia " +
          `(${copia.geradoEm.slice(0, 10)}), rode prisma migrate deploy e tente de novo.`,
      );
    }
    const [{ n }] = await prisma.$queryRawUnsafe<{ n: number }[]>(`SELECT count(*)::int AS n FROM usuario`) as [{ n: number }];
    if (n > 0) throw new Error("O banco de destino já tem contas de usuário. Use um banco novo e vazio.");

    const tabelas = await tabelasDoBanco(prisma);
    const nomes = Object.keys(copia.tabelas);
    if (JSON.stringify(tabelas) !== JSON.stringify([...nomes].sort())) throw new Error("As tabelas da cópia não batem com as do banco.");
    const ordem = ordemDeInsercao(nomes, await chavesEstrangeiras(prisma));

    await prisma.$transaction(
      async (tx) => {
        await tx.$executeRawUnsafe(`TRUNCATE ${tabelas.map((t) => `public.${identificador(t)}`).join(", ")}`);
        for (const t of ordem) {
          const id = identificador(t);
          await tx.$executeRawUnsafe(`ALTER TABLE public.${id} DISABLE TRIGGER USER`);
          await tx.$executeRawUnsafe(
            `INSERT INTO public.${id} SELECT * FROM json_populate_recordset(NULL::public.${id}, $1::json)`,
            JSON.stringify(copia.tabelas[t]),
          );
          await tx.$executeRawUnsafe(`ALTER TABLE public.${id} ENABLE TRIGGER USER`);
          const [c] = await tx.$queryRawUnsafe<{ n: number }[]>(`SELECT count(*)::int AS n FROM public.${id}`);
          if (c?.n !== copia.tabelas[t]!.length) throw new Error(`A tabela ${t} voltou com ${c?.n} de ${copia.tabelas[t]!.length} registros.`);
        }
        // Colunas com numeração automática (a auditoria): o contador tem de
        // continuar depois do maior número restaurado, senão o próximo registro
        // repete um id e o sistema não consegue nem registrar o login.
        const sequencias = await tx.$queryRawUnsafe<{ tabela: string; coluna: string }[]>(
          `SELECT table_name AS tabela, column_name AS coluna FROM information_schema.columns
           WHERE table_schema = 'public' AND column_default LIKE 'nextval(%'`,
        );
        for (const { tabela, coluna } of sequencias) {
          if (!/^[A-Za-z0-9_]+$/.test(coluna)) throw new Error(`Nome de coluna inesperado: ${coluna}`);
          const t = identificador(tabela);
          await tx.$executeRawUnsafe(
            `SELECT setval(pg_get_serial_sequence('public.${t}', '${coluna}'), coalesce(max("${coluna}"), 0) + 1, false) FROM public.${t}`,
          );
        }
      },
      { timeout: 600_000, maxWait: 60_000 },
    );
    const total = nomes.reduce((s, t) => s + copia.tabelas[t]!.length, 0);
    console.log(`Cópia de ${copia.geradoEm} restaurada: ${nomes.length} tabelas, ${total} registros.`);
    console.log("Agora aponte a DATABASE_URL da Vercel para este banco, com as mesmas chaves CHAVE_CRIPTOGRAFIA_V* e AUTH_SECRET.");
  } finally {
    await prisma.$disconnect();
  }
}

main().catch((e) => {
  console.error(e instanceof Error ? e.message : e);
  process.exit(1);
});
