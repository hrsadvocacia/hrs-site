"use client";

import { useActionState } from "react";
import { criarCaso, type EstadoCaso } from "./acoes";

const AREAS: [string, string][] = [
  ["TRABALHISTA", "Trabalhista"],
  ["FAMILIA", "Família"],
  ["PREVIDENCIARIO", "Previdenciário"],
  ["IMOBILIARIO", "Imobiliário"],
  ["CIVEL", "Cível"],
  ["EMPRESARIAL", "Empresarial"],
  ["TRIBUTARIO", "Tributário"],
  ["CRIMINAL", "Criminal"],
];

export function FormularioCaso({
  clientes,
  advogados,
  inicial,
}: {
  clientes: { id: string; nome: string }[];
  advogados: { id: string; nome: string }[];
  inicial: Record<string, string>;
}) {
  const [estado, enviar, pendente] = useActionState<EstadoCaso, FormData>(criarCaso, {});
  const v = (c: string) => estado.valores?.[c] ?? inicial[c] ?? "";
  const erro = (c: string) => estado.campos?.[c];

  return (
    <form className="formulario" action={enviar}>
      {estado.erro && <p className="aviso aviso-erro">{estado.erro}</p>}
      <fieldset>
        <legend>Caso</legend>
        <label>
          <span>Cliente</span>
          <select key={`c-${v("clienteId")}`} name="clienteId" defaultValue={v("clienteId")} required>
            <option value="">Escolha o cliente</option>
            {clientes.map((c) => <option key={c.id} value={c.id}>{c.nome}</option>)}
          </select>
          {erro("clienteId") && <small className="erro-campo">{erro("clienteId")}</small>}
        </label>
        <label>
          <span>O que é o caso</span>
          <input name="titulo" defaultValue={v("titulo")} placeholder="Ex.: Reclamação trabalhista contra a empresa X" required />
          {erro("titulo") && <small className="erro-campo">{erro("titulo")}</small>}
        </label>
        <div className="linha">
          <label>
            <span>Área</span>
            <select key={`a-${v("area")}`} name="area" defaultValue={v("area")}>
              <option value="">Não informada</option>
              {AREAS.map(([a, n]) => <option key={a} value={a}>{n}</option>)}
            </select>
          </label>
          <label>
            <span>Responsável</span>
            <select key={`r-${v("responsavelId")}`} name="responsavelId" defaultValue={v("responsavelId")} required>
              <option value="">Escolha</option>
              {advogados.map((a) => <option key={a.id} value={a.id}>{a.nome}</option>)}
            </select>
            {erro("responsavelId") && <small className="erro-campo">{erro("responsavelId")}</small>}
          </label>
          <label>
            <span>Previsão interna</span>
            <input type="date" name="previsao" defaultValue={v("previsao")} />
            <small>Data combinada no escritório. Prazo processual vai em Prazos.</small>
          </label>
        </div>
      </fieldset>
      <fieldset>
        <legend>Documentos que faltam</legend>
        <label>
          <span>Um por linha</span>
          <textarea name="documentos" defaultValue={v("documentos")} placeholder={"RG e CPF\nComprovante de endereço\nCTPS"} />
        </label>
      </fieldset>
      <fieldset>
        <legend>Observações</legend>
        <label>
          <span>Anotações</span>
          <textarea name="observacoes" defaultValue={v("observacoes")} />
          <small>Dado de saúde não vai aqui: tem cadastro próprio na ficha do cliente.</small>
        </label>
      </fieldset>
      <div className="acoes">
        <button type="submit" disabled={pendente}>{pendente ? "Salvando..." : "Criar caso"}</button>
      </div>
    </form>
  );
}
