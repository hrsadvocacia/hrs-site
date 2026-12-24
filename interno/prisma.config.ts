import "dotenv/config";
import { defineConfig } from "prisma/config";

// A URL do banco NUNCA vai para o repositorio: vem de variavel de ambiente
// (Vercel Project Settings -> Environment Variables, escopo do projeto interno).
export default defineConfig({
  schema: "prisma/schema.prisma",
  migrations: { path: "prisma/migrations" },
  // Migracao vai pela conexao direta quando existe (Neon: DATABASE_URL_UNPOOLED);
  // o pooler em modo transacao nao segura o lock de migracao.
  datasource: { url: process.env["DATABASE_URL_UNPOOLED"] ?? process.env["DATABASE_URL"] },
});
