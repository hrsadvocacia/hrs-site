/**
 * Carga inicial pelo terminal: `npm run seed`, com DATABASE_URL, as chaves e os
 * SEED_EMAIL_* no .env. A logica fica em prisma/carga.ts, compartilhada com a
 * tela /instalacao, que faz a mesma carga pelo navegador.
 */
import "dotenv/config";
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "../generated/prisma/client.ts";
import { executarCarga } from "./carga.ts";

const prisma = new PrismaClient({
  adapter: new PrismaPg({ connectionString: process.env["DATABASE_URL"]! }),
});

async function main() {
  console.log("Seed da Fase 0 — HRS Interno\n");
  const { credenciais, provisorios } = await executarCarga(prisma, { log: (l) => console.log(l) });

  if (credenciais.length > 0) {
    console.log(
      "\n" +
        "=".repeat(72) +
        "\nCREDENCIAIS INICIAIS — anote agora, nao serao exibidas de novo.\n" +
        "Troque a senha no primeiro acesso.\n" +
        "=".repeat(72) +
        "\n" +
        credenciais
          .map((c) =>
            [
              `  ${c.nome} <${c.email}>`,
              `    senha temporaria: ${c.senhaTemporaria}`,
              `    2FA (cadastre no app autenticador): ${c.uriTotp}`,
            ].join("\n"),
          )
          .join("\n\n") +
        "\n" +
        "=".repeat(72),
    );
  }

  if (provisorios.length > 0) {
    console.log(
      "\n" + "!".repeat(72) +
        "\nATENCAO — CONTA(S) COM E-MAIL PROVISORIO\n" +
        "!".repeat(72) + "\n" +
        "O e-mail e a IDENTIDADE DE LOGIN. As contas abaixo ficaram com um\n" +
        "endereco do dominio porque a variavel correspondente nao estava\n" +
        "definida no .env:\n\n" +
        provisorios.map((p) => `  - ${p}`).join("\n") +
        "\n\nSe a caixa real for outra, corrija AGORA: defina a variavel, apague a\n" +
        "conta criada e rode a carga de novo; ou, se o sistema ja estiver em uso,\n" +
        "altere o cadastro pela tela de Contas.\n" +
        "!".repeat(72),
    );
  }

  console.log(
    "\nPENDENTE DE PREENCHIMENTO HUMANO (ver docs/CALENDARIO.md):\n" +
      "  - feriados estaduais de GO, PI e MA;\n" +
      "  - feriados municipais de Goiania, Teresina e Timon;\n" +
      "  - suspensoes de expediente por portaria de cada tribunal.\n" +
      "  Sem isso o motor de prazos da Fase 1 NAO deve ser usado em producao.\n",
  );
}

main()
  .then(() => prisma.$disconnect())
  .catch(async (erro) => {
    console.error(erro);
    await prisma.$disconnect();
    process.exit(1);
  });
