"use client";

import { useActionState } from "react";
import { testarCopia, type EstadoTeste } from "./acoes";

export function FormularioTeste() {
  const [estado, enviar, pendente] = useActionState<EstadoTeste, FormData>(testarCopia, {});
  return (
    <form className="formulario" action={enviar}>
      {estado.erro && <p className="aviso aviso-erro">{estado.erro}</p>}
      {estado.ok && <p className="aviso aviso-ok">O teste passou. A cópia restaura por inteiro.</p>}
      {estado.conferencias && estado.conferencias.length > 0 && (
        <ul>{estado.conferencias.map((c) => <li key={c}>{c}</li>)}</ul>
      )}
      <fieldset>
        <legend>2. Testar a restauração</legend>
        <label>
          <span>Arquivo da cópia</span>
          <input type="file" name="arquivo" accept=".hrsbkp" required />
        </label>
        <label>
          <span>Frase da cópia</span>
          <input type="password" name="frase" autoComplete="off" required />
        </label>
        <small>Leva até um minuto. A restauração acontece num espaço à parte e é desfeita no fim: nada muda no sistema.</small>
      </fieldset>
      <div className="acoes">
        <button type="submit" disabled={pendente}>{pendente ? "Testando..." : "Testar a cópia"}</button>
      </div>
    </form>
  );
}
