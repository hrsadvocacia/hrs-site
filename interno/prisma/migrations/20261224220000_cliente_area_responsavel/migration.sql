-- Origens que faltavam para as metas do trafego pago.
ALTER TYPE "OrigemCliente" ADD VALUE 'GOOGLE_ADS';
ALTER TYPE "OrigemCliente" ADD VALUE 'SITE';

-- Areas de atuacao do site.
CREATE TYPE "AreaAtuacao" AS ENUM ('TRABALHISTA', 'FAMILIA', 'PREVIDENCIARIO', 'IMOBILIARIO', 'CIVEL', 'EMPRESARIAL');

ALTER TABLE "cliente"
  ADD COLUMN "areas" "AreaAtuacao"[] DEFAULT ARRAY[]::"AreaAtuacao"[],
  ADD COLUMN "advogadoResponsavelId" UUID;

CREATE INDEX "cliente_advogadoResponsavelId_idx" ON "cliente"("advogadoResponsavelId");

ALTER TABLE "cliente"
  ADD CONSTRAINT "cliente_advogadoResponsavelId_fkey"
  FOREIGN KEY ("advogadoResponsavelId") REFERENCES "usuario"("id") ON DELETE SET NULL ON UPDATE CASCADE;
