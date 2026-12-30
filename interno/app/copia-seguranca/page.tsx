import { Cabecalho } from "@/app/cabecalho";
import { exigirPermissao } from "@/lib/sessao";
import { prisma } from "@/lib/prisma";
import { dataHoraBR } from "@/lib/tempo";
import { TAMANHO_MINIMO_FRASE } from "@/lib/backup/formato";
import { FormularioTeste } from "./formularios";

export const metadata = { title: "Cópia de segurança — HRS Interno" };
export const dynamic = "force-dynamic";

const kb = (b: number) => (b < 1024 * 1024 ? `${Math.ceil(b / 1024)} KB` : `${(b / 1024 / 1024).toFixed(1)} MB`);

export default async function CopiaSeguranca({ searchParams }: { searchParams: Promise<{ erro?: string }> }) {
  const usuario = await exigirPermissao("relatorioSocio", "exportar");
  const { erro } = await searchParams;
  const registros = await prisma.copiaSeguranca.findMany({
    orderBy: { criadoEm: "desc" }, take: 20, include: { usuario: { select: { nome: true } } },
  });
  const ultimaGerada = registros.find((r) => r.tipo === "GERADA");
  const ultimoTeste = registros.find((r) => r.tipo === "RESTAURACAO_TESTADA");

  return (
    <>
      <Cabecalho nome={usuario.nome} perfil={usuario.perfil} unidade={usuario.unidade} />
      <main>
        <h1>Cópia de segurança</h1>
        <p className="legenda">
          A cópia sai cifrada com uma frase que só você conhece e vai para o seu computador. Guarde o arquivo em dois
          lugares (por exemplo, o computador e um pendrive ou o Google Drive) e a frase no gerenciador de senhas.
          Sem a frase, ninguém abre a cópia, nem você.
        </p>

        <div className="cartao">
          <div className="linha">
            <div><strong>Última cópia</strong><div>{ultimaGerada ? `${dataHoraBR(ultimaGerada.criadoEm)} por ${ultimaGerada.usuario.nome}` : "nenhuma ainda"}</div></div>
            <div><strong>Último teste</strong><div>{ultimoTeste ? `${dataHoraBR(ultimoTeste.criadoEm)}: ${ultimoTeste.ok ? "passou" : "falhou"}` : "nenhum ainda"}</div></div>
          </div>
          <p className="legenda">Sugestão: uma cópia por semana e um teste por mês, com a cópia mais recente.</p>
        </div>

        {erro && <p className="aviso aviso-erro">{erro}</p>}
        <form className="formulario" method="post" action="/copia-seguranca/gerar">
          <fieldset>
            <legend>1. Gerar uma cópia agora</legend>
            <div className="linha">
              <label>
                <span>Frase da cópia</span>
                <input type="password" name="frase" minLength={TAMANHO_MINIMO_FRASE} autoComplete="new-password" required />
              </label>
              <label>
                <span>Repita a frase</span>
                <input type="password" name="confirmacao" minLength={TAMANHO_MINIMO_FRASE} autoComplete="new-password" required />
              </label>
            </div>
            <small>
              Pelo menos {TAMANHO_MINIMO_FRASE} caracteres. Pode ser sempre a mesma frase; o arquivo baixa sozinho.
              As chaves de criptografia do sistema não vão na cópia: elas ficam guardadas à parte, no seu gerenciador de senhas.
            </small>
          </fieldset>
          <div className="acoes"><button type="submit">Gerar e baixar a cópia</button></div>
        </form>

        <FormularioTeste />

        <h2>Histórico</h2>
        <div className="rolagem">
          <table>
            <thead><tr><th>Quando</th><th>O quê</th><th>Quem</th><th>Tamanho</th><th>Registros</th><th>Resultado</th></tr></thead>
            <tbody>
              {registros.map((r) => (
                <tr key={r.id}>
                  <td>{dataHoraBR(r.criadoEm)}</td>
                  <td>{r.tipo === "GERADA" ? "Cópia gerada" : "Teste de restauração"}</td>
                  <td>{r.usuario.nome}</td>
                  <td>{kb(r.bytes)}</td>
                  <td>{r.linhas}</td>
                  <td>{r.ok ? <span className="etiqueta">ok</span> : <span className="etiqueta etiqueta-alerta">falhou</span>}{r.detalhe ? ` ${r.detalhe}` : ""}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </main>
    </>
  );
}
