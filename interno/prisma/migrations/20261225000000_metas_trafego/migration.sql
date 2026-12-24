-- CreateTable
CREATE TABLE "metas_trafego" (
    "id" INTEGER NOT NULL DEFAULT 1,
    "investimentoSemanal" DECIMAL(14,2) NOT NULL,
    "contatosSemana" INTEGER NOT NULL,
    "contratosMinimo" INTEGER NOT NULL,
    "contratosMaximo" INTEGER NOT NULL,
    "honorarioMedio" DECIMAL(14,2) NOT NULL,
    "baseHonorarioMedio" TEXT,
    "alteradoPorId" UUID,
    "atualizadoEm" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "metas_trafego_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "semana_trafego" (
    "id" UUID NOT NULL,
    "inicio" DATE NOT NULL,
    "investimento" DECIMAL(14,2) NOT NULL,
    "contatos" INTEGER NOT NULL,
    "contratos" INTEGER NOT NULL,
    "observacoes" TEXT,
    "registradoPorId" UUID NOT NULL,
    "criadoEm" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "atualizadoEm" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "semana_trafego_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "semana_trafego_inicio_key" ON "semana_trafego"("inicio");

-- AddForeignKey
ALTER TABLE "metas_trafego" ADD CONSTRAINT "metas_trafego_alteradoPorId_fkey" FOREIGN KEY ("alteradoPorId") REFERENCES "usuario"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "semana_trafego" ADD CONSTRAINT "semana_trafego_registradoPorId_fkey" FOREIGN KEY ("registradoPorId") REFERENCES "usuario"("id") ON DELETE RESTRICT ON UPDATE CASCADE;


-- Metas iniciais informadas pelo escritório em 24/12/2026. O honorário médio é
-- estimativa (ver baseHonorarioMedio) e pode ser alterado na tela de metas.
INSERT INTO "metas_trafego" ("id", "investimentoSemanal", "contatosSemana", "contratosMinimo", "contratosMaximo", "honorarioMedio", "baseHonorarioMedio", "atualizadoEm")
VALUES (1, 210.00, 20, 2, 3, 4500.00,
  'Estimativa de 24/12/2026: média dos pedidos de 6 ações trabalhistas de nov e dez/2026 (cerca de R$ 36 mil; mediana R$ 24,5 mil), supondo que o cliente receba metade do pedido, e 30% de honorários no êxito. Não é receita garantida.',
  CURRENT_TIMESTAMP)
ON CONFLICT ("id") DO NOTHING;
