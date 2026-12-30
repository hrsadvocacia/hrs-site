"use client";

import Link from "next/link";
import { useActionState } from "react";
import { AREA_ATUACAO, UNIDADE } from "@/lib/rotulos";
import { confirmarImportacao, previaImportacao, type EstadoImportacao } from "./acoes";

const SITUACAO = { nova: "entra", existe: "já existe: fica de fora", erro: "erro: fica de fora" } as const;

export function Importacao() {
  const [previa, verPrevia, carregando] = useActionState<EstadoImportacao, FormData>(previaImportacao, {});
  const [final, importar, gravando] = useActionState<EstadoImportacao, FormData>(confirmarImportacao, {});
  const linhas = previa.linhas ?? [];
  const novas = linhas.filter((l) => l.situacao === "nova").length;

  if (final.ok) return <p className="aviso aviso-ok">{final.ok} <Link href="/clientes">Ver clientes</Link></p>;

  return (
    <>
      <form className="formulario" action={verPrevia}>
        {previa.erro && <p className="aviso aviso-erro">{previa.erro}</p>}
        <fieldset>
          <legend>1. Escolher a planilha</legend>
          <label>
            <span>Arquivo CSV (separado por ponto e vírgula)</span>
            <input type="file" name="arquivo" accept=".csv,text/csv" required />
          </label>
          <small>Nada é gravado nesta etapa: você vê a prévia primeiro.</small>
        </fieldset>
        <div className="acoes"><button type="submit" disabled={carregando}>{carregando ? "Lendo..." : "Ver a prévia"}</button></div>
      </form>

      {linhas.length > 0 && (
        <>
          <h2>2. Prévia: {novas} de {linhas.length} entram</h2>
          <div className="rolagem">
            <table>
              <thead><tr><th>Linha</th><th>Nome</th><th>Áreas</th><th>Responsável</th><th>Unidade</th><th>Situação</th></tr></thead>
              <tbody>
                {linhas.map((l) => (
                  <tr key={l.linha} style={l.situacao === "nova" ? undefined : { opacity: 0.6 }}>
                    <td>{l.linha}</td>
                    <td>{l.nome || "—"}</td>
                    <td>{l.areas.map((a) => AREA_ATUACAO[a] ?? a).join(", ") || "—"}</td>
                    <td>{l.responsavelNome ?? "—"}</td>
                    <td>{l.unidade ? UNIDADE[l.unidade] : "a sua"}</td>
                    <td>
                      {SITUACAO[l.situacao]}{l.erro ? ` (${l.erro})` : ""}
                      {l.avisos.length > 0 && <small style={{ display: "block" }}>{l.avisos.join(" ")}</small>}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <form className="formulario" action={importar}>
            {final.erro && <p className="aviso aviso-erro">{final.erro}</p>}
            <input type="hidden" name="texto" value={previa.texto ?? ""} />
            {!previa.copiaRecente && (
              <p className="aviso aviso-atencao">
                Antes de gravar, gere uma cópia de segurança em <Link href="/copia-seguranca">Cópia de segurança</Link>.
                Depois volte e confirme.
              </p>
            )}
            <p className="legenda">
              Os clientes entram sem CPF (aparece “CPF a completar” na ficha) e com a origem “Importação de planilha”.
              Se algo sair errado, a importação pode ser desfeita nesta tela.
            </p>
            <div className="acoes">
              <button type="submit" disabled={gravando || novas === 0}>{gravando ? "Importando..." : `Importar ${novas} cliente(s)`}</button>
            </div>
          </form>
        </>
      )}
    </>
  );
}
