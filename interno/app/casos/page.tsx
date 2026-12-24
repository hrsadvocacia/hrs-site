import Link from "next/link";
import { Cabecalho } from "@/app/cabecalho";
import { exigirPermissao } from "@/lib/sessao";
import { prisma } from "@/lib/prisma";
import { pode } from "@/lib/rbac";
import { AREA_ATUACAO, ETAPA_CASO } from "@/lib/rotulos";
import { dataBR } from "@/lib/tempo";
import type { AreaAtuacao, Prisma } from "@/generated/prisma/client";
import { advogadosAtivos } from "@/app/clientes/advogados";
import { Quadro, type CartaoCaso } from "./quadro";

export const metadata = { title: "Quadro de casos — HRS Interno" };

const DIA = 24 * 60 * 60 * 1000;

export default async function Casos({
  searchParams,
}: {
  searchParams: Promise<{ responsavel?: string; area?: string; finalizados?: string }>;
}) {
  const usuario = await exigirPermissao("processo", "ler");
  const f = await searchParams;

  const where: Prisma.CasoWhereInput = {};
  if (f.responsavel && /^[0-9a-f-]{36}$/i.test(f.responsavel)) where.responsavelId = f.responsavel;
  if (f.area && f.area in AREA_ATUACAO) where.area = f.area as AreaAtuacao;
  // Finalizado sai do quadro depois de 30 dias, a menos que se peca para ver.
  if (f.finalizados !== "1") {
    where.OR = [{ etapa: { not: "FINALIZADO" } }, { etapaDesde: { gte: new Date(Date.now() - 30 * DIA) } }];
  }

  const [casos, advogados] = await Promise.all([
    prisma.caso.findMany({
      where,
      orderBy: { etapaDesde: "asc" },
      take: 500,
      select: {
        id: true,
        titulo: true,
        etapa: true,
        etapaDesde: true,
        previsao: true,
        cliente: { select: { nome: true } },
        responsavel: { select: { nome: true } },
        _count: { select: { documentos: { where: { recebido: false } } } },
      },
    }),
    advogadosAtivos(),
  ]);

  const agora = Date.now();
  const cartoes: CartaoCaso[] = casos.map((c) => ({
    id: c.id,
    titulo: c.titulo,
    cliente: c.cliente.nome,
    responsavel: c.responsavel.nome,
    etapa: c.etapa,
    diasNaEtapa: Math.floor((agora - c.etapaDesde.getTime()) / DIA),
    documentosFaltando: c._count.documentos,
    previsao: c.previsao ? dataBR(c.previsao) : null,
  }));

  return (
    <>
      <Cabecalho nome={usuario.nome} perfil={usuario.perfil} unidade={usuario.unidade} />
      <main>
        <h1>Quadro de casos</h1>
        <p className="legenda">
          Arraste o cartão para a etapa seguinte ou escolha a etapa na lista do cartão. A borda amarela marca o
          que está há 15 dias ou mais na mesma etapa.
        </p>
        <form className="acoes" style={{ marginBottom: "1rem", flexWrap: "wrap" }}>
          <select name="responsavel" defaultValue={f.responsavel ?? ""} aria-label="Responsável">
            <option value="">Todos os responsáveis</option>
            {advogados.map((a) => <option key={a.id} value={a.id}>{a.nome}</option>)}
          </select>
          <select name="area" defaultValue={f.area ?? ""} aria-label="Área">
            <option value="">Todas as áreas</option>
            {Object.entries(AREA_ATUACAO).map(([v, n]) => <option key={v} value={v}>{n}</option>)}
          </select>
          <label style={{ flexDirection: "row", alignItems: "center", gap: ".35rem" }}>
            <input type="checkbox" name="finalizados" value="1" defaultChecked={f.finalizados === "1"} style={{ width: "auto" }} />
            <span>Mostrar finalizados antigos</span>
          </label>
          <button type="submit" className="botao-secundario">Filtrar</button>
          {pode(usuario.perfil, "processo", "criar") && (
            <Link className="botao" href="/casos/novo">Novo caso</Link>
          )}
        </form>
        <Quadro
          etapas={Object.entries(ETAPA_CASO)}
          cartoes={cartoes}
          podeMover={pode(usuario.perfil, "processo", "editar")}
        />
      </main>
    </>
  );
}
