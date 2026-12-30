import Link from "next/link";
import { Cabecalho } from "@/app/cabecalho";
import { exigirPermissao } from "@/lib/sessao";
import { prisma } from "@/lib/prisma";
import { pode } from "@/lib/rbac";
import { deDecimal, formatarBRL, formatarCentavos } from "@/lib/honorarios/dinheiro";
import { dataBR, hojeISO, iso } from "@/lib/tempo";
import {
  avaliarSemana,
  fimDaSemana,
  inicioDaSemana,
  percentual,
  projecaoDaMeta,
  somar,
  ultimasSemanas,
  type Metas,
  type Situacao,
} from "@/lib/metas/trafego";
import { FormularioMetas, FormularioSemana } from "./formularios";

export const metadata = { title: "Metas do tráfego — HRS Interno" };

const PADRAO: Metas = {
  investimentoSemanalCentavos: 21_000,
  contatosSemana: 20,
  contratosMinimo: 2,
  contratosMaximo: 3,
  honorarioMedioCentavos: 450_000,
};

const SEMANAS_NA_TABELA = 8;

function etiqueta(s: Situacao) {
  if (s === "abaixo") return <span className="etiqueta etiqueta-alerta">abaixo</span>;
  if (s === "acima") return <span className="etiqueta">acima</span>;
  if (s === "dentro") return <span className="etiqueta etiqueta-pendente">na meta</span>;
  return null;
}

const periodo = (inicio: string) =>
  `${dataBR(new Date(`${inicio}T00:00:00Z`))} a ${dataBR(new Date(`${fimDaSemana(inicio)}T00:00:00Z`))}`;

export default async function MetasTrafego() {
  const usuario = await exigirPermissao("financeiro", "ler");
  const hoje = hojeISO();
  const segundas = ultimasSemanas(hoje, SEMANAS_NA_TABELA);
  const maisAntiga = new Date(`${segundas[segundas.length - 1]}T00:00:00Z`);
  const inicioAtual = new Date(`${inicioDaSemana(hoje)}T00:00:00Z`);

  const [config, semanas, cadastradosNaSemana] = await Promise.all([
    prisma.metasTrafego.findUnique({ where: { id: 1 }, include: { alteradoPor: { select: { nome: true } } } }),
    prisma.semanaTrafego.findMany({ where: { inicio: { gte: maisAntiga } }, orderBy: { inicio: "desc" } }),
    // Sugestao de contratos: cliente novo da semana vindo do anuncio ou do site.
    prisma.cliente.count({
      where: { criadoEm: { gte: inicioAtual }, origem: { in: ["GOOGLE_ADS", "SITE"] } },
    }),
  ]);

  const metas: Metas = config
    ? {
        investimentoSemanalCentavos: deDecimal(config.investimentoSemanal),
        contatosSemana: config.contatosSemana,
        contratosMinimo: config.contratosMinimo,
        contratosMaximo: config.contratosMaximo,
        honorarioMedioCentavos: deDecimal(config.honorarioMedio),
      }
    : PADRAO;
  const projecao = projecaoDaMeta(metas);

  const lancadas = semanas.map((s) => ({
    inicio: iso(s.inicio),
    investimentoCentavos: deDecimal(s.investimento),
    contatos: s.contatos,
    contratos: s.contratos,
    observacoes: s.observacoes ?? "",
  }));
  const porInicio = new Map(lancadas.map((s) => [s.inicio, s]));
  const total = somar(lancadas);
  const resultadoTotal = avaliarSemana({ inicio: "", ...total }, metas);
  const podeLancar = pode(usuario.perfil, "financeiro", "criar");
  const podeEditarMetas = pode(usuario.perfil, "financeiro", "editar");

  const faixaContratos =
    metas.contratosMinimo === metas.contratosMaximo
      ? `${metas.contratosMinimo}`
      : `${metas.contratosMinimo} a ${metas.contratosMaximo}`;

  return (
    <>
      <Cabecalho nome={usuario.nome} perfil={usuario.perfil} unidade={usuario.unidade} />
      <main>
        <h1>Metas do tráfego</h1>
        <p className="legenda"><Link href="/metas/mes">Painel do mês (receita sem trabalhista, contratos, entrada)</Link></p>
        <p className="legenda">
          Anúncios de {formatarBRL(metas.investimentoSemanalCentavos)} por semana para trazer {metas.contatosSemana} contatos
          e fechar {faixaContratos} contratos. A semana vai de segunda a domingo.
        </p>

        <section className="grade" style={{ marginBottom: "1.5rem" }}>
          <div className="indicador">
            <div className="rotulo">Conversão esperada</div>
            <div className="numero">
              {percentual(projecao.conversaoMinima)}
              {projecao.conversaoMaxima !== projecao.conversaoMinima && ` a ${percentual(projecao.conversaoMaxima)}`}
            </div>
            <div className="legenda" style={{ margin: 0 }}>dos contatos viram contrato</div>
          </div>
          <div className="indicador">
            <div className="rotulo">Custo por contrato</div>
            <div className="numero">
              {projecao.custoPorContratoCentavos === null ? "—" : formatarBRL(projecao.custoPorContratoCentavos)}
            </div>
            <div className="legenda" style={{ margin: 0 }}>
              {projecao.custoPorContatoCentavos === null ? "" : `${formatarBRL(projecao.custoPorContatoCentavos)} por contato`}
            </div>
          </div>
          <div className="indicador">
            <div className="rotulo">Honorários que uma semana gera</div>
            <div className="numero">{formatarBRL(projecao.honorarioEsperadoMinimoCentavos)}</div>
            <div className="legenda" style={{ margin: 0 }}>
              a {formatarBRL(projecao.honorarioEsperadoMaximoCentavos)}; cerca de{" "}
              {formatarBRL(projecao.honorarioEsperadoMesCentavos)} por mês de anúncio, recebidos no fim de cada processo
            </div>
          </div>
        </section>

        <div className="aviso aviso-atencao" style={{ marginBottom: "1.5rem" }}>
          <strong>O honorário médio de {formatarBRL(metas.honorarioMedioCentavos)} é estimativa.</strong>{" "}
          {config?.baseHonorarioMedio ??
            "Ainda não há base registrada para esse valor."}{" "}
          O honorário de êxito só entra quando o processo termina, meses depois do contrato.
        </div>

        <h2>Últimas {SEMANAS_NA_TABELA} semanas</h2>
        <div className="rolagem">
          <table>
            <thead>
              <tr>
                <th>Semana</th>
                <th>Gasto</th>
                <th>Contatos</th>
                <th>Contratos</th>
                <th>Conversão</th>
                <th>Custo por contrato</th>
                <th>Honorários futuros (estimativa)</th>
              </tr>
            </thead>
            <tbody>
              {segundas.map((inicio) => {
                const s = porInicio.get(inicio);
                if (!s) {
                  return (
                    <tr key={inicio}>
                      <td>{periodo(inicio)}</td>
                      <td colSpan={6} className="vazio">Não lançada</td>
                    </tr>
                  );
                }
                const r = avaliarSemana(s, metas);
                return (
                  <tr key={inicio} title={s.observacoes || undefined}>
                    <td>{periodo(inicio)}</td>
                    <td>{formatarBRL(s.investimentoCentavos)}</td>
                    <td>{s.contatos} {etiqueta(r.situacaoContatos)}</td>
                    <td>{s.contratos} {etiqueta(r.situacaoContratos)}</td>
                    <td>{percentual(r.conversao)}</td>
                    <td>{r.custoPorContratoCentavos === null ? "—" : formatarBRL(r.custoPorContratoCentavos)}</td>
                    <td>{formatarBRL(r.honorarioEsperadoCentavos)}</td>
                  </tr>
                );
              })}
            </tbody>
            {lancadas.length > 0 && (
              <tfoot>
                <tr>
                  <th>Total lançado</th>
                  <th>{formatarBRL(total.investimentoCentavos)}</th>
                  <th>{total.contatos}</th>
                  <th>{total.contratos}</th>
                  <th>{percentual(resultadoTotal.conversao)}</th>
                  <th>{resultadoTotal.custoPorContratoCentavos === null ? "—" : formatarBRL(resultadoTotal.custoPorContratoCentavos)}</th>
                  <th>{formatarBRL(resultadoTotal.honorarioEsperadoCentavos)}</th>
                </tr>
              </tfoot>
            )}
          </table>
        </div>

        {podeLancar && (
          <section style={{ marginTop: "1.5rem" }}>
            <FormularioSemana
              semanas={segundas.slice(0, 4).map((inicio) => {
                const s = porInicio.get(inicio);
                return {
                  valor: inicio,
                  rotulo: periodo(inicio),
                  dados: s && {
                    investimento: formatarCentavos(s.investimentoCentavos),
                    contatos: s.contatos,
                    contratos: s.contratos,
                    observacoes: s.observacoes,
                  },
                };
              })}
              inicial={{
                investimento: formatarCentavos(metas.investimentoSemanalCentavos),
                sugestaoContratos: cadastradosNaSemana,
              }}
            />
          </section>
        )}

        {podeEditarMetas && (
          <details style={{ marginTop: "1.5rem" }}>
            <summary>Alterar metas</summary>
            {config?.alteradoPor && (
              <p className="legenda">
                Alteradas por {config.alteradoPor.nome} em {dataBR(config.atualizadoEm)}.
              </p>
            )}
            <FormularioMetas
              inicial={{
                investimentoSemanal: formatarCentavos(metas.investimentoSemanalCentavos),
                contatosSemana: String(metas.contatosSemana),
                contratosMinimo: String(metas.contratosMinimo),
                contratosMaximo: String(metas.contratosMaximo),
                honorarioMedio: formatarCentavos(metas.honorarioMedioCentavos),
                baseHonorarioMedio: config?.baseHonorarioMedio ?? "",
              }}
            />
          </details>
        )}
      </main>
    </>
  );
}
