-- CreateEnum
CREATE TYPE "EtapaCaso" AS ENUM ('AGUARDANDO_DOCUMENTOS', 'EM_ABERTO', 'PROTOCOLAR', 'PROTOCOLADO', 'TRANSITO_JULGADO', 'CUMPRIMENTO', 'FINALIZADO');

-- CreateTable
CREATE TABLE "caso" (
    "id" UUID NOT NULL,
    "clienteId" UUID NOT NULL,
    "titulo" TEXT NOT NULL,
    "area" "AreaAtuacao",
    "etapa" "EtapaCaso" NOT NULL DEFAULT 'AGUARDANDO_DOCUMENTOS',
    "etapaDesde" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "responsavelId" UUID NOT NULL,
    "processoId" UUID,
    "previsao" DATE,
    "observacoes" TEXT,
    "criadoEm" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "atualizadoEm" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "caso_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "caso_documento" (
    "id" UUID NOT NULL,
    "casoId" UUID NOT NULL,
    "nome" TEXT NOT NULL,
    "recebido" BOOLEAN NOT NULL DEFAULT false,
    "criadoEm" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "caso_documento_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "caso_processoId_key" ON "caso"("processoId");

-- CreateIndex
CREATE INDEX "caso_etapa_idx" ON "caso"("etapa");

-- CreateIndex
CREATE INDEX "caso_responsavelId_etapa_idx" ON "caso"("responsavelId", "etapa");

-- CreateIndex
CREATE INDEX "caso_clienteId_idx" ON "caso"("clienteId");

-- CreateIndex
CREATE INDEX "caso_documento_casoId_idx" ON "caso_documento"("casoId");

-- AddForeignKey
ALTER TABLE "caso" ADD CONSTRAINT "caso_clienteId_fkey" FOREIGN KEY ("clienteId") REFERENCES "cliente"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "caso" ADD CONSTRAINT "caso_responsavelId_fkey" FOREIGN KEY ("responsavelId") REFERENCES "usuario"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "caso" ADD CONSTRAINT "caso_processoId_fkey" FOREIGN KEY ("processoId") REFERENCES "processo"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "caso_documento" ADD CONSTRAINT "caso_documento_casoId_fkey" FOREIGN KEY ("casoId") REFERENCES "caso"("id") ON DELETE CASCADE ON UPDATE CASCADE;

