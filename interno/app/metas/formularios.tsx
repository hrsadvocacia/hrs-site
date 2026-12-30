"use client";

import { useActionState } from "react";
import { salvarMetaMensal, salvarMetas, salvarSemana, type EstadoMetas } from "./acoes";

function Mensagem({ estado }: { estado: EstadoMetas }) {
  if (estado.erro) return <p className="aviso aviso-erro">{estado.erro}</p>;
  if (estado.ok) return <p className="aviso aviso-ok">{estado.ok}</p>;
  return null;
}

export function FormularioSemana({
  semanas,
  inicial,
}: {
  semanas: { valor: string; rotulo: string; dados?: { investimento: string; contatos: number; contratos: number; observacoes: string } }[];
  inicial: { investimento: string; sugestaoContratos: number };
}) {
  const [estado, enviar, pendente] = useActionState<EstadoMetas, FormData>(salvarSemana, {});
  const erro = (c: string) => estado.campos?.[c];
  const atual = semanas[0];
  return (
    <form className="formulario" action={enviar}>
      <Mensagem estado={estado} />
      <fieldset>
        <legend>Lançar uma semana</legend>
        <label>
          <span>Semana</span>
          <select name="dia" defaultValue={atual?.valor}>
            {semanas.map((s) => (
              <option key={s.valor} value={s.valor}>
                {s.rotulo}{s.dados ? " (já lançada: salvar corrige)" : ""}
              </option>
            ))}
          </select>
          {erro("dia") && <small className="erro-campo">{erro("dia")}</small>}
        </label>
        <div className="linha">
          <label>
            <span>Gasto em anúncios (R$)</span>
            <input name="investimento" inputMode="decimal" defaultValue={atual?.dados?.investimento ?? inicial.investimento} required />
            {erro("investimento") && <small className="erro-campo">{erro("investimento")}</small>}
          </label>
          <label>
            <span>Contatos recebidos</span>
            <input name="contatos" type="number" min={0} defaultValue={atual?.dados?.contatos ?? ""} required />
            {erro("contatos") && <small className="erro-campo">{erro("contatos")}</small>}
          </label>
          <label>
            <span>Contratos fechados</span>
            <input name="contratos" type="number" min={0} defaultValue={atual?.dados?.contratos ?? inicial.sugestaoContratos} required />
            {erro("contratos") && <small className="erro-campo">{erro("contratos")}</small>}
          </label>
        </div>
        <label>
          <span>Observações</span>
          <input name="observacoes" defaultValue={atual?.dados?.observacoes ?? ""} placeholder="Ex.: campanha pausada dois dias por falta de saldo" />
        </label>
        <p className="legenda" style={{ marginBottom: 0 }}>
          Contratos sugeridos: clientes cadastrados nesta semana com origem Google Ads ou Site. Ajuste se algum
          contrato não passou pelo cadastro.
        </p>
      </fieldset>
      <button type="submit" disabled={pendente}>{pendente ? "Salvando…" : "Salvar semana"}</button>
    </form>
  );
}

export function FormularioMetas({ inicial }: { inicial: Record<string, string> }) {
  const [estado, enviar, pendente] = useActionState<EstadoMetas, FormData>(salvarMetas, {});
  const erro = (c: string) => estado.campos?.[c];
  return (
    <form className="formulario" action={enviar}>
      <Mensagem estado={estado} />
      <fieldset>
        <legend>Metas</legend>
        <div className="linha">
          <label>
            <span>Investimento por semana (R$)</span>
            <input name="investimentoSemanal" inputMode="decimal" defaultValue={inicial.investimentoSemanal} required />
            {erro("investimentoSemanal") && <small className="erro-campo">{erro("investimentoSemanal")}</small>}
          </label>
          <label>
            <span>Contatos por semana</span>
            <input name="contatosSemana" type="number" min={0} defaultValue={inicial.contatosSemana} required />
            {erro("contatosSemana") && <small className="erro-campo">{erro("contatosSemana")}</small>}
          </label>
        </div>
        <div className="linha">
          <label>
            <span>Contratos por semana: mínimo</span>
            <input name="contratosMinimo" type="number" min={0} defaultValue={inicial.contratosMinimo} required />
            {erro("contratosMinimo") && <small className="erro-campo">{erro("contratosMinimo")}</small>}
          </label>
          <label>
            <span>Contratos por semana: máximo</span>
            <input name="contratosMaximo" type="number" min={0} defaultValue={inicial.contratosMaximo} required />
            {erro("contratosMaximo") && <small className="erro-campo">{erro("contratosMaximo")}</small>}
          </label>
        </div>
        <label>
          <span>Honorário médio estimado por contrato (R$)</span>
          <input name="honorarioMedio" inputMode="decimal" defaultValue={inicial.honorarioMedio} required />
          {erro("honorarioMedio") && <small className="erro-campo">{erro("honorarioMedio")}</small>}
        </label>
        <label>
          <span>De onde vem o honorário médio</span>
          <textarea name="baseHonorarioMedio" rows={3} defaultValue={inicial.baseHonorarioMedio} />
        </label>
      </fieldset>
      <button type="submit" disabled={pendente}>{pendente ? "Salvando…" : "Salvar metas"}</button>
    </form>
  );
}

export function FormularioMetaMensal({ mes, inicial }: { mes: string; inicial: { receitaMeta: string; contratosMeta: string; observacao: string } }) {
  const [estado, enviar, pendente] = useActionState<EstadoMetas, FormData>(salvarMetaMensal, {});
  const erro = (c: string) => estado.campos?.[c];
  return (
    <form className="formulario" action={enviar}>
      <Mensagem estado={estado} />
      <input type="hidden" name="mes" value={mes} />
      <fieldset>
        <legend>Meta deste mês</legend>
        <div className="linha">
          <label>
            <span>Receita sem trabalhista (R$)</span>
            <input name="receitaMeta" inputMode="decimal" defaultValue={inicial.receitaMeta} placeholder="3.600,00" />
            {erro("receitaMeta") && <small className="erro-campo">{erro("receitaMeta")}</small>}
          </label>
          <label>
            <span>Contratos com entrada</span>
            <input name="contratosMeta" inputMode="numeric" defaultValue={inicial.contratosMeta} />
            {erro("contratosMeta") && <small className="erro-campo">{erro("contratosMeta")}</small>}
          </label>
        </div>
        <label>
          <span>Observação</span>
          <input name="observacao" defaultValue={inicial.observacao} />
        </label>
      </fieldset>
      <div className="acoes">
        <button type="submit" disabled={pendente}>{pendente ? "Salvando..." : "Salvar meta do mês"}</button>
      </div>
    </form>
  );
}
