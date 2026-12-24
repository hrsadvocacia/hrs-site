"use client";

import Link from "next/link";
import { useOptimistic, useState, useTransition } from "react";
import { moverCaso } from "./acoes";

export interface CartaoCaso {
  id: string;
  titulo: string;
  cliente: string;
  responsavel: string;
  etapa: string;
  diasNaEtapa: number;
  documentosFaltando: number;
  previsao: string | null;
}

/**
 * Quadro com uma coluna por etapa. No computador o cartao e arrastado de uma
 * coluna para outra; no celular, onde arrastar e ruim, cada cartao tem uma
 * lista para escolher a etapa.
 */
export function Quadro({
  etapas,
  cartoes,
  podeMover,
}: {
  etapas: [string, string][];
  cartoes: CartaoCaso[];
  podeMover: boolean;
}) {
  const [lista, mover] = useOptimistic(cartoes, (atual, { id, etapa }: { id: string; etapa: string }) =>
    atual.map((c) => (c.id === id ? { ...c, etapa, diasNaEtapa: 0 } : c)),
  );
  const [, iniciar] = useTransition();
  const [alvo, setAlvo] = useState<string | null>(null);
  const [erro, setErro] = useState<string | null>(null);

  function levar(id: string, etapa: string) {
    iniciar(async () => {
      mover({ id, etapa });
      const r = await moverCaso(id, etapa);
      setErro(r.erro ?? null);
    });
  }

  return (
    <>
      {erro && <p className="aviso aviso-erro">{erro}</p>}
      <div className="quadro">
        {etapas.map(([etapa, nome]) => {
          const daEtapa = lista.filter((c) => c.etapa === etapa);
          return (
            <section
              key={etapa}
              className={`quadro-coluna${alvo === etapa ? " alvo" : ""}`}
              onDragOver={(e) => {
                if (!podeMover) return;
                e.preventDefault();
                setAlvo(etapa);
              }}
              onDragLeave={() => setAlvo((a) => (a === etapa ? null : a))}
              onDrop={(e) => {
                e.preventDefault();
                setAlvo(null);
                const id = e.dataTransfer.getData("text/plain");
                if (id) levar(id, etapa);
              }}
            >
              <h2>
                <span>{nome}</span>
                <span className="legenda" style={{ margin: 0 }}>{daEtapa.length}</span>
              </h2>
              {daEtapa.map((c) => (
                <article
                  key={c.id}
                  className={`quadro-cartao${c.diasNaEtapa >= 15 && etapa !== "FINALIZADO" ? " parado" : ""}`}
                  draggable={podeMover}
                  onDragStart={(e) => e.dataTransfer.setData("text/plain", c.id)}
                >
                  <Link href={`/casos/${c.id}`}>{c.titulo}</Link>
                  <small>{c.cliente}</small>
                  <small>{c.responsavel}</small>
                  {c.documentosFaltando > 0 && (
                    <small>Faltam {c.documentosFaltando} documento(s)</small>
                  )}
                  {c.previsao && <small>Previsão: {c.previsao}</small>}
                  <small>
                    {c.diasNaEtapa === 0 ? "Entrou hoje nesta etapa" : `${c.diasNaEtapa} dia(s) nesta etapa`}
                  </small>
                  {podeMover && (
                    <select
                      aria-label="Mudar etapa"
                      value={c.etapa}
                      onChange={(e) => levar(c.id, e.target.value)}
                    >
                      {etapas.map(([v, n]) => (
                        <option key={v} value={v}>{n}</option>
                      ))}
                    </select>
                  )}
                </article>
              ))}
            </section>
          );
        })}
      </div>
    </>
  );
}
