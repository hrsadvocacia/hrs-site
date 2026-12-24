import "dotenv/config";
import { defineConfig } from "prisma/config";

/**
 * O Neon gratuito desliga o banco quando fica parado, e ele leva alguns
 * segundos para acordar. A Vercel roda o build longe de Sao Paulo, e o padrao
 * de 5 segundos para conectar estoura antes de o banco acordar: o
 * `prisma migrate deploy` falha com P1001 e a publicacao inteira cai. Com 30
 * segundos o banco acorda a tempo. So entra quando a URL nao define o valor.
 */
function comEsperaDeConexao(url: string | undefined): string | undefined {
  if (!url) return url;
  try {
    const u = new URL(url);
    if (!u.searchParams.has("connect_timeout")) u.searchParams.set("connect_timeout", "30");
    return u.toString();
  } catch {
    return url;
  }
}

// A URL do banco NUNCA vai para o repositorio: vem de variavel de ambiente
// (Vercel Project Settings -> Environment Variables, escopo do projeto interno).
export default defineConfig({
  schema: "prisma/schema.prisma",
  migrations: { path: "prisma/migrations" },
  // Migracao vai pela conexao direta quando existe (Neon: DATABASE_URL_UNPOOLED);
  // o pooler em modo transacao nao segura o lock de migracao.
  datasource: { url: comEsperaDeConexao(process.env["DATABASE_URL_UNPOOLED"] ?? process.env["DATABASE_URL"]) },
});
