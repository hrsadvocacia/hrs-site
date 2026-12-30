-- CreateEnum
CREATE TYPE "TipoCopiaSeguranca" AS ENUM ('GERADA', 'RESTAURACAO_TESTADA');

-- AlterEnum
-- This migration adds more than one value to an enum.
-- With PostgreSQL versions 11 and earlier, this is not possible
-- in a single migration. This can be worked around by creating
-- multiple migrations, each migration adding only one value to
-- the enum.


ALTER TYPE "AreaAtuacao" ADD VALUE 'TRIBUTARIO';
ALTER TYPE "AreaAtuacao" ADD VALUE 'CRIMINAL';

-- AlterEnum
-- This migration adds more than one value to an enum.
-- With PostgreSQL versions 11 and earlier, this is not possible
-- in a single migration. This can be worked around by creating
-- multiple migrations, each migration adding only one value to
-- the enum.


ALTER TYPE "CategoriaTemplate" ADD VALUE 'ANIVERSARIO';
ALTER TYPE "CategoriaTemplate" ADD VALUE 'DATA_COMEMORATIVA';

-- AlterTable
ALTER TABLE "cliente" ADD COLUMN     "aceitaFelicitacoes" BOOLEAN NOT NULL DEFAULT false,
ADD COLUMN     "aceitaFelicitacoesEm" TIMESTAMP(3),
ADD COLUMN     "importacaoId" UUID;

-- AlterTable
ALTER TABLE "contrato_honorarios" ADD COLUMN     "area" "AreaAtuacao",
ADD COLUMN     "parcelasBeneficio" INTEGER,
ADD COLUMN     "valorBeneficioMensal" DECIMAL(14,2),
ADD COLUMN     "valorMulta" DECIMAL(14,2);

-- CreateTable
CREATE TABLE "meta_mensal" (
    "mes" DATE NOT NULL,
    "receitaMeta" DECIMAL(14,2) NOT NULL,
    "contratosMeta" INTEGER,
    "observacao" TEXT,
    "alteradoPorId" UUID,
    "atualizadoEm" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "meta_mensal_pkey" PRIMARY KEY ("mes")
);

-- CreateTable
CREATE TABLE "importacao_clientes" (
    "id" UUID NOT NULL,
    "quantidade" INTEGER NOT NULL,
    "origem" TEXT NOT NULL,
    "criadoPorId" UUID NOT NULL,
    "criadoEm" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "desfeitaEm" TIMESTAMP(3),
    "desfeitaPorId" UUID,

    CONSTRAINT "importacao_clientes_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "copia_seguranca" (
    "id" UUID NOT NULL,
    "tipo" "TipoCopiaSeguranca" NOT NULL,
    "usuarioId" UUID NOT NULL,
    "criadoEm" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "sha256" TEXT NOT NULL,
    "bytes" INTEGER NOT NULL,
    "tabelas" INTEGER NOT NULL,
    "linhas" INTEGER NOT NULL,
    "ok" BOOLEAN NOT NULL,
    "detalhe" TEXT,

    CONSTRAINT "copia_seguranca_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "copia_seguranca_tipo_criadoEm_idx" ON "copia_seguranca"("tipo", "criadoEm");

-- AddForeignKey
ALTER TABLE "cliente" ADD CONSTRAINT "cliente_importacaoId_fkey" FOREIGN KEY ("importacaoId") REFERENCES "importacao_clientes"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "meta_mensal" ADD CONSTRAINT "meta_mensal_alteradoPorId_fkey" FOREIGN KEY ("alteradoPorId") REFERENCES "usuario"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "importacao_clientes" ADD CONSTRAINT "importacao_clientes_criadoPorId_fkey" FOREIGN KEY ("criadoPorId") REFERENCES "usuario"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "importacao_clientes" ADD CONSTRAINT "importacao_clientes_desfeitaPorId_fkey" FOREIGN KEY ("desfeitaPorId") REFERENCES "usuario"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "copia_seguranca" ADD CONSTRAINT "copia_seguranca_usuarioId_fkey" FOREIGN KEY ("usuarioId") REFERENCES "usuario"("id") ON DELETE RESTRICT ON UPDATE CASCADE;


-- Metas mensais de 2027: sugestao do Plano de 2027, editavel na tela /metas/mes.
INSERT INTO meta_mensal (mes, "receitaMeta", "contratosMeta", observacao, "atualizadoEm") VALUES (DATE '2027-01-01', 3600.00, 1, 'Sugestão do Plano de 2027 (cenário provável, sem êxito: parcelas, entradas e mensais). Ainda não aprovada: ajustar na reunião.', CURRENT_TIMESTAMP) ON CONFLICT (mes) DO NOTHING;
INSERT INTO meta_mensal (mes, "receitaMeta", "contratosMeta", observacao, "atualizadoEm") VALUES (DATE '2027-02-01', 4100.00, 1, 'Sugestão do Plano de 2027 (cenário provável, sem êxito: parcelas, entradas e mensais). Ainda não aprovada: ajustar na reunião.', CURRENT_TIMESTAMP) ON CONFLICT (mes) DO NOTHING;
INSERT INTO meta_mensal (mes, "receitaMeta", "contratosMeta", observacao, "atualizadoEm") VALUES (DATE '2027-03-01', 4300.00, 1, 'Sugestão do Plano de 2027 (cenário provável, sem êxito: parcelas, entradas e mensais). Ainda não aprovada: ajustar na reunião.', CURRENT_TIMESTAMP) ON CONFLICT (mes) DO NOTHING;
INSERT INTO meta_mensal (mes, "receitaMeta", "contratosMeta", observacao, "atualizadoEm") VALUES (DATE '2027-04-01', 5000.00, 2, 'Sugestão do Plano de 2027 (cenário provável, sem êxito: parcelas, entradas e mensais). Ainda não aprovada: ajustar na reunião.', CURRENT_TIMESTAMP) ON CONFLICT (mes) DO NOTHING;
INSERT INTO meta_mensal (mes, "receitaMeta", "contratosMeta", observacao, "atualizadoEm") VALUES (DATE '2027-05-01', 5300.00, 2, 'Sugestão do Plano de 2027 (cenário provável, sem êxito: parcelas, entradas e mensais). Ainda não aprovada: ajustar na reunião.', CURRENT_TIMESTAMP) ON CONFLICT (mes) DO NOTHING;
INSERT INTO meta_mensal (mes, "receitaMeta", "contratosMeta", observacao, "atualizadoEm") VALUES (DATE '2027-06-01', 7400.00, 2, 'Sugestão do Plano de 2027 (cenário provável, sem êxito: parcelas, entradas e mensais). Ainda não aprovada: ajustar na reunião.', CURRENT_TIMESTAMP) ON CONFLICT (mes) DO NOTHING;
INSERT INTO meta_mensal (mes, "receitaMeta", "contratosMeta", observacao, "atualizadoEm") VALUES (DATE '2027-07-01', 7400.00, 2, 'Sugestão do Plano de 2027 (cenário provável, sem êxito: parcelas, entradas e mensais). Ainda não aprovada: ajustar na reunião.', CURRENT_TIMESTAMP) ON CONFLICT (mes) DO NOTHING;
INSERT INTO meta_mensal (mes, "receitaMeta", "contratosMeta", observacao, "atualizadoEm") VALUES (DATE '2027-08-01', 7400.00, 2, 'Sugestão do Plano de 2027 (cenário provável, sem êxito: parcelas, entradas e mensais). Ainda não aprovada: ajustar na reunião.', CURRENT_TIMESTAMP) ON CONFLICT (mes) DO NOTHING;
INSERT INTO meta_mensal (mes, "receitaMeta", "contratosMeta", observacao, "atualizadoEm") VALUES (DATE '2027-09-01', 8500.00, 2, 'Sugestão do Plano de 2027 (cenário provável, sem êxito: parcelas, entradas e mensais). Ainda não aprovada: ajustar na reunião.', CURRENT_TIMESTAMP) ON CONFLICT (mes) DO NOTHING;
INSERT INTO meta_mensal (mes, "receitaMeta", "contratosMeta", observacao, "atualizadoEm") VALUES (DATE '2027-10-01', 8500.00, 2, 'Sugestão do Plano de 2027 (cenário provável, sem êxito: parcelas, entradas e mensais). Ainda não aprovada: ajustar na reunião.', CURRENT_TIMESTAMP) ON CONFLICT (mes) DO NOTHING;
INSERT INTO meta_mensal (mes, "receitaMeta", "contratosMeta", observacao, "atualizadoEm") VALUES (DATE '2027-11-01', 8500.00, 2, 'Sugestão do Plano de 2027 (cenário provável, sem êxito: parcelas, entradas e mensais). Ainda não aprovada: ajustar na reunião.', CURRENT_TIMESTAMP) ON CONFLICT (mes) DO NOTHING;
INSERT INTO meta_mensal (mes, "receitaMeta", "contratosMeta", observacao, "atualizadoEm") VALUES (DATE '2027-12-01', 9300.00, 2, 'Sugestão do Plano de 2027 (cenário provável, sem êxito: parcelas, entradas e mensais). Ainda não aprovada: ajustar na reunião.', CURRENT_TIMESTAMP) ON CONFLICT (mes) DO NOTHING;
