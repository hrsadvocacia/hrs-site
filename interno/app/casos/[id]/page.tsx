import Link from "next/link";
import { notFound } from "next/navigation";
import { Cabecalho } from "@/app/cabecalho";
import { exigirPermissao } from "@/lib/sessao";
import { prisma } from "@/lib/prisma";
import { pode } from "@/lib/rbac";
import { AREA_ATUACAO, ETAPA_CASO, rotulo } from "@/lib/rotulos";
import { dataBR } from "@/lib/tempo";
import { adicionarDocumento, alternarDocumento, moverCasoForm, vincularProcesso } from "../acoes";

export const metadata = { title: "Caso — HRS Interno" };

export default async function DetalheCaso({ params }: { params: Promise<{ id: string }> }) {
  const usuario = await exigirPermissao("processo", "ler");
  const { id } = await params;
  if (!/^[0-9a-f-]{36}$/i.test(id)) notFound();

  const caso = await prisma.caso.findUnique({
    where: { id },
    include: {
      cliente: { select: { id: true, nome: true } },
      responsavel: { select: { nome: true } },
      processo: { select: { id: true, numeroCnj: true } },
      documentos: { orderBy: { criadoEm: "asc" } },
    },
  });
  if (!caso) notFound();

  const podeEditar = pode(usuario.perfil, "processo", "editar");
  // Processos do mesmo cliente que ainda nao estao ligados a outro caso.
  const processosDoCliente = podeEditar
    ? await prisma.processo.findMany({
        where: {
          partes: { some: { clienteId: caso.cliente.id } },
          OR: [{ caso: null }, { caso: { id: caso.id } }],
        },
        select: { id: true, numeroCnj: true },
        orderBy: { criadoEm: "desc" },
      })
    : [];
  const faltando = caso.documentos.filter((d) => !d.recebido).length;

  return (
    <>
      <Cabecalho nome={usuario.nome} perfil={usuario.perfil} unidade={usuario.unidade} />
      <main>
        <p className="legenda"><Link href="/casos">← Quadro de casos</Link></p>
        <h1>{caso.titulo}</h1>
        <div className="cartao">
          <div className="linha">
            <div><strong>Cliente</strong><div><Link href={`/clientes/${caso.cliente.id}`}>{caso.cliente.nome}</Link></div></div>
            <div><strong>Responsável</strong><div>{caso.responsavel.nome}</div></div>
            <div><strong>Área</strong><div>{caso.area ? rotulo(AREA_ATUACAO, caso.area) : "Não informada"}</div></div>
          </div>
          <div className="linha">
            <div><strong>Etapa</strong><div>{rotulo(ETAPA_CASO, caso.etapa)} desde {dataBR(caso.etapaDesde)}</div></div>
            <div><strong>Previsão interna</strong><div>{dataBR(caso.previsao)}</div></div>
            <div>
              <strong>Processo</strong>
              <div>{caso.processo ? <Link href={`/processos/${caso.processo.id}`}>{caso.processo.numeroCnj}</Link> : "Ainda sem número"}</div>
            </div>
          </div>
          {caso.observacoes && <p style={{ marginBottom: 0, whiteSpace: "pre-wrap" }}>{caso.observacoes}</p>}
        </div>

        {podeEditar && (
          <form action={moverCasoForm} className="acoes" style={{ margin: "1rem 0" }}>
            <input type="hidden" name="id" value={caso.id} />
            <select name="etapa" defaultValue={caso.etapa} aria-label="Etapa">
              {Object.entries(ETAPA_CASO).map(([v, n]) => <option key={v} value={v}>{n}</option>)}
            </select>
            <button type="submit" className="botao-secundario">Mudar etapa</button>
          </form>
        )}

        <h2>Documentos {faltando > 0 ? `(faltam ${faltando})` : ""}</h2>
        {caso.documentos.length === 0 ? (
          <p className="vazio">Nenhum documento na lista.</p>
        ) : (
          <div className="cartao">
            {caso.documentos.map((d) => (
              <form key={d.id} action={alternarDocumento} style={{ display: "flex", alignItems: "center", gap: ".5rem", margin: ".25rem 0" }}>
                <input type="hidden" name="id" value={d.id} />
                <span className={`etiqueta${d.recebido ? "" : " etiqueta-pendente"}`}>{d.recebido ? "recebido" : "falta"}</span>
                <span style={{ textDecoration: d.recebido ? "line-through" : "none" }}>{d.nome}</span>
                {podeEditar && (
                  <button type="submit" className="botao-secundario" style={{ marginLeft: "auto", padding: ".15rem .6rem" }}>
                    {d.recebido ? "Desfazer" : "Chegou"}
                  </button>
                )}
              </form>
            ))}
          </div>
        )}
        {podeEditar && (
          <form action={adicionarDocumento} className="acoes" style={{ marginTop: ".5rem" }}>
            <input type="hidden" name="casoId" value={caso.id} />
            <input name="nome" placeholder="Outro documento" style={{ maxWidth: 320 }} />
            <button type="submit" className="botao-secundario">Incluir</button>
          </form>
        )}

        {podeEditar && (
          <>
            <h2>Processo</h2>
            {processosDoCliente.length === 0 ? (
              <p className="vazio">
                Depois do protocolo, cadastre o processo em <Link href="/processos/novo">Processos</Link> com o cliente
                como parte, e ligue aqui.
              </p>
            ) : (
              <form action={vincularProcesso} className="acoes">
                <input type="hidden" name="casoId" value={caso.id} />
                <select name="processoId" defaultValue={caso.processo?.id ?? ""} aria-label="Processo">
                  <option value="">Sem processo</option>
                  {processosDoCliente.map((p) => <option key={p.id} value={p.id}>{p.numeroCnj}</option>)}
                </select>
                <button type="submit" className="botao-secundario">Ligar</button>
              </form>
            )}
          </>
        )}
      </main>
    </>
  );
}
