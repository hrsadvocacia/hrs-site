import Link from "next/link";
import { Cabecalho } from "@/app/cabecalho";
import { exigirPermissao } from "@/lib/sessao";
import { prisma } from "@/lib/prisma";
import { pode } from "@/lib/rbac";
import { deDecimal, formatarBRL, formatarCentavos } from "@/lib/honorarios/dinheiro";
import { hojeISO } from "@/lib/tempo";
import { limitesDoMes, mesAnterior, mesSeguinte, painelDoMes } from "@/lib/metas/mensal";
import { FormularioMetaMensal } from "../formularios";

export const metadata = { title: "Painel do mês — HRS Interno" };
export const dynamic = "force-dynamic";

const NOMES = ["janeiro", "fevereiro", "março", "abril", "maio", "junho", "julho", "agosto", "setembro", "outubro", "novembro", "dezembro"];
const nomeMes = (mes: string) => `${NOMES[Number(mes.slice(5, 7)) - 1]} de ${mes.slice(0, 4)}`;
const pct = (v: number | null) => (v === null ? "—" : `${Math.round(v * 100)}%`);
const dia = (iso: string) => new Date(`${iso}T00:00:00Z`);

export default async function PainelDoMes({ searchParams }: { searchParams: Promise<{ mes?: string }> }) {
  const usuario = await exigirPermissao("financeiro", "ler");
  const { mes: pedido } = await searchParams;
  const mes = pedido && /^\d{4}-(0[1-9]|1[0-2])$/.test(pedido) ? pedido : hojeISO().slice(0, 7);
  const { inicio, fim } = limitesDoMes(mes);
  const periodo = { gte: dia(inicio), lt: dia(fim) };

  const [lancamentos, contratos, semanas, meta] = await Promise.all([
    prisma.lancamentoHonorarios.findMany({
      where: { recebido: true, provisao: false, recebidoEm: periodo },
      select: { valor: true, provisao: true, contrato: { select: { area: true } } },
    }),
    prisma.contratoHonorarios.findMany({
      where: { dataAssinatura: periodo },
      select: { area: true, valorFixo: true, valorProLabore: true, valorMensal: true, cliente: { select: { origem: true } } },
    }),
    prisma.semanaTrafego.findMany({ where: { inicio: periodo }, select: { investimento: true } }),
    prisma.metaMensal.findUnique({ where: { mes: dia(inicio) } }),
  ]);

  const positivo = (v: unknown) => deDecimal(v as string | null) > 0;
  const p = painelDoMes(
    lancamentos.map((l) => ({ valorCentavos: deDecimal(l.valor), area: l.contrato?.area ?? null, provisao: l.provisao })),
    contratos.map((c) => ({
      area: c.area,
      comEntrada: positivo(c.valorFixo) || positivo(c.valorProLabore) || positivo(c.valorMensal),
      origemCliente: c.cliente.origem,
    })),
    semanas.reduce((s, x) => s + deDecimal(x.investimento), 0),
    meta ? deDecimal(meta.receitaMeta) : null,
  );

  return (
    <>
      <Cabecalho nome={usuario.nome} perfil={usuario.perfil} unidade={usuario.unidade} />
      <main>
        <h1>Painel do mês: {nomeMes(mes)}</h1>
        <p className="legenda">
          <Link href={`/metas/mes?mes=${mesAnterior(mes)}`}>← {nomeMes(mesAnterior(mes))}</Link> ·{" "}
          <Link href={`/metas/mes?mes=${mesSeguinte(mes)}`}>{nomeMes(mesSeguinte(mes))} →</Link> ·{" "}
          <Link href="/metas">metas do tráfego</Link>
        </p>
        <p className="legenda">
          Como combinado na ata de 20/12/2026, a meta do mês não conta honorários trabalhistas: eles aparecem à parte.
          Receita é o que foi marcado como recebido no mês; provisão de êxito não entra.
        </p>

        <div className="cartao">
          <div className="linha">
            <div><strong>Receita sem trabalhista</strong><div>{formatarBRL(p.receitaSemTrabalhistaCentavos)}</div></div>
            <div><strong>Meta</strong><div>{p.metaCentavos === null ? "sem meta" : formatarBRL(p.metaCentavos)}</div></div>
            <div><strong>Atingido</strong><div>{pct(p.atingido)}</div></div>
            <div><strong>Trabalhista (à parte)</strong><div>{formatarBRL(p.receitaTrabalhistaCentavos)}</div></div>
          </div>
          {p.receitaSemAreaCentavos > 0 && (
            <p className="aviso aviso-atencao">
              {formatarBRL(p.receitaSemAreaCentavos)} vieram de contrato sem área informada e foram somados à receita sem trabalhista.
              Informe a área no contrato para separar certo.
            </p>
          )}
        </div>

        <div className="cartao">
          <div className="linha">
            <div><strong>Contratos novos</strong><div>{p.contratos}{meta?.contratosMeta ? ` (meta de ${meta.contratosMeta} com entrada)` : ""}</div></div>
            <div><strong>Trabalhistas</strong><div>{p.contratosTrabalhistas}</div></div>
            <div><strong>Com entrada</strong><div>{p.contratosComEntrada} ({pct(p.percentualComEntrada)})</div></div>
          </div>
          <div className="linha">
            <div><strong>Gasto em anúncios</strong><div>{formatarBRL(p.investimentoAnunciosCentavos)}</div></div>
            <div><strong>Contratos vindos do Google Ads</strong><div>{p.contratosGoogleAds}</div></div>
            <div><strong>Anúncio por contrato</strong><div>{p.custoPorContratoAdsCentavos === null ? "—" : formatarBRL(p.custoPorContratoAdsCentavos)}</div></div>
          </div>
          <p className="legenda">
            O gasto soma as semanas de anúncio lançadas em Metas do tráfego que começam neste mês. Contrato do Google Ads é o
            de cliente cadastrado com origem Google Ads.
          </p>
        </div>

        {meta?.observacao && <p className="legenda">Sobre a meta: {meta.observacao}</p>}

        {pode(usuario.perfil, "financeiro", "editar") && (
          <FormularioMetaMensal
            key={mes}
            mes={mes}
            inicial={{
              receitaMeta: meta ? formatarCentavos(deDecimal(meta.receitaMeta)) : "",
              contratosMeta: meta?.contratosMeta?.toString() ?? "",
              observacao: meta?.observacao ?? "",
            }}
          />
        )}
      </main>
    </>
  );
}
