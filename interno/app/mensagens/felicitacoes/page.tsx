import Link from "next/link";
import { Cabecalho } from "@/app/cabecalho";
import { exigirPermissao } from "@/lib/sessao";
import { prisma } from "@/lib/prisma";
import { pode } from "@/lib/rbac";
import { dataBR, dataUTC, hojeISO, iso } from "@/lib/tempo";
import { renderizar } from "@/lib/mensagens/variaveis";
import { aniversariosProximos, datasComemorativas, datasNaJanela, linkWhatsapp, NOME_ESCRITORIO, primeiroNome } from "@/lib/mensagens/felicitacoes";
import { marcarFelicitacao } from "./acoes";

export const metadata = { title: "Felicitações — HRS Interno" };
export const dynamic = "force-dynamic";

const JANELA = 7;
const DIA = 86_400_000;

interface Linha {
  clienteId: string;
  nome: string;
  quando: string;
  texto: string;
  link: string | null;
  enviadaEm: Date | null;
  templateId: string;
  data?: string;
  /** Aniversário só se manda no dia: o texto diz "hoje é o seu dia". */
  soNoDia?: boolean;
}

function Tabela({ linhas, podeMarcar }: { linhas: Linha[]; podeMarcar: boolean }) {
  if (linhas.length === 0) return <p className="legenda">Ninguém nesta lista.</p>;
  return (
    <div className="rolagem">
      <table>
        <thead><tr><th>Cliente</th><th>Quando</th><th>Mensagem</th><th></th></tr></thead>
        <tbody>
          {linhas.map((l) => (
            <tr key={`${l.clienteId}-${l.data ?? "aniv"}`}>
              <td><Link href={`/clientes/${l.clienteId}`}>{l.nome}</Link></td>
              <td>{l.quando}</td>
              <td style={{ maxWidth: "32rem" }}>{l.texto}</td>
              <td>
                {l.enviadaEm ? (
                  <span className="etiqueta">enviada em {dataBR(l.enviadaEm)}</span>
                ) : l.soNoDia ? (
                  <span className="legenda">enviar no dia</span>
                ) : (
                  <div style={{ display: "flex", gap: ".5rem", flexWrap: "wrap" }}>
                    {l.link ? (
                      <a className="botao" href={l.link} target="_blank" rel="noopener noreferrer">Abrir no WhatsApp</a>
                    ) : (
                      <span className="etiqueta etiqueta-alerta">WhatsApp inválido no cadastro</span>
                    )}
                    {podeMarcar && l.link && (
                      <form action={marcarFelicitacao}>
                        <input type="hidden" name="clienteId" value={l.clienteId} />
                        <input type="hidden" name="templateId" value={l.templateId} />
                        {l.data && <input type="hidden" name="data" value={l.data} />}
                        <button className="botao-secundario" type="submit">Marquei como enviada</button>
                      </form>
                    )}
                  </div>
                )}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export default async function Felicitacoes() {
  const usuario = await exigirPermissao("atendimento", "ler");
  const hoje = hojeISO();
  const desde = new Date(dataUTC(hoje).getTime() - 2 * JANELA * DIA);

  const [clientes, semConsentimento, modelos, envios] = await Promise.all([
    prisma.cliente.findMany({
      where: { ativo: true, aceitaFelicitacoes: true },
      select: {
        id: true, nome: true, dataNascimento: true,
        contatos: { where: { tipo: "WHATSAPP", autorizaContato: true }, select: { valor: true }, orderBy: { principal: "desc" }, take: 1 },
      },
      orderBy: { nome: "asc" },
    }),
    prisma.cliente.count({ where: { ativo: true, aceitaFelicitacoes: false } }),
    prisma.templateMensagem.findMany({
      where: { ativo: true, validadoEm: { not: null }, canal: "WHATSAPP", categoria: { in: ["ANIVERSARIO", "DATA_COMEMORATIVA"] } },
      orderBy: { criadoEm: "asc" },
    }),
    prisma.envioMensagem.findMany({
      where: { criadoEm: { gte: desde }, template: { categoria: { in: ["ANIVERSARIO", "DATA_COMEMORATIVA"] } } },
      select: { clienteId: true, criadoEm: true, variaveis: true, template: { select: { categoria: true } } },
    }),
  ]);
  const modeloAniversario = modelos.find((m) => m.categoria === "ANIVERSARIO");
  const modeloData = modelos.find((m) => m.categoria === "DATA_COMEMORATIVA");

  /** Envio do mesmo tipo para o cliente nos 8 dias antes da data (ou depois). */
  const enviadaEm = (clienteId: string, categoria: string, data: string, votos?: string): Date | null => {
    const limite = dataUTC(data).getTime() - (JANELA + 1) * DIA;
    const e = envios.find((x) =>
      x.clienteId === clienteId && x.template.categoria === categoria && x.criadoEm.getTime() >= limite &&
      (votos === undefined || (x.variaveis as Record<string, string> | null)?.data_comemorativa === votos));
    return e?.criadoEm ?? null;
  };

  const semNascimento = clientes.filter((c) => !c.dataNascimento).length;
  const semWhatsapp = clientes.filter((c) => c.contatos.length === 0).length;
  const comWhatsapp = clientes.filter((c) => c.contatos.length > 0);

  const quando = (data: string, emDias: number) =>
    emDias === 0 ? "hoje" : emDias === 1 ? "amanhã" : `${dataBR(dataUTC(data))} (em ${emDias} dias)`;

  const linhasAniversario: Linha[] = modeloAniversario
    ? aniversariosProximos(
        comWhatsapp.filter((c) => c.dataNascimento).map((c) => ({ id: c.id, nome: c.nome, nascimento: iso(c.dataNascimento!), whatsapp: c.contatos[0]!.valor })),
        hoje, JANELA,
      ).map(({ cliente, data, emDias }) => {
        const texto = renderizar(modeloAniversario.corpo, { primeiro_nome: primeiroNome(cliente.nome), nome: cliente.nome, escritorio: NOME_ESCRITORIO });
        return {
          clienteId: cliente.id, nome: cliente.nome, quando: quando(data, emDias), texto,
          link: linkWhatsapp(cliente.whatsapp, texto), enviadaEm: enviadaEm(cliente.id, "ANIVERSARIO", data), templateId: modeloAniversario.id,
          soNoDia: emDias > 0,
        };
      })
    : [];

  const datas = datasNaJanela(hoje, JANELA);
  const ano = Number(hoje.slice(0, 4));
  const calendario = [...datasComemorativas(ano), ...datasComemorativas(ano + 1)].filter((d) => d.data >= hoje).slice(0, 5);
  const podeMarcar = pode(usuario.perfil, "atendimento", "criar");

  return (
    <>
      <Cabecalho nome={usuario.nome} perfil={usuario.perfil} unidade={usuario.unidade} />
      <main>
        <h1>Felicitações</h1>
        <p className="legenda">
          Aniversários e datas comemorativas dos próximos {JANELA} dias, só de clientes que autorizaram.
          Você abre o WhatsApp do escritório com o texto pronto, envia e marca aqui. Nada sai sozinho.
        </p>

        <div className="cartao">
          <div className="linha">
            <div><strong>Com autorização</strong><div>{clientes.length}</div></div>
            <div><strong>Ativos sem autorização</strong><div>{semConsentimento}</div></div>
            <div><strong>Autorizados sem data de nascimento</strong><div>{semNascimento}</div></div>
            <div><strong>Autorizados sem WhatsApp</strong><div>{semWhatsapp}</div></div>
          </div>
          <p className="legenda">A autorização e a data de nascimento ficam na ficha do cliente, em Editar.</p>
        </div>

        <h2>Aniversários</h2>
        {modeloAniversario ? <Tabela linhas={linhasAniversario} podeMarcar={podeMarcar} /> : (
          <p className="aviso aviso-atencao">Não há modelo ativo de aniversário. Crie um em <Link href="/mensagens/novo">Novo template</Link>.</p>
        )}

        <h2>Datas comemorativas</h2>
        {!modeloData && <p className="aviso aviso-atencao">Não há modelo ativo de data comemorativa. Crie um em <Link href="/mensagens/novo">Novo template</Link>.</p>}
        {modeloData && datas.length === 0 && (
          <p className="legenda">Nenhuma data nos próximos {JANELA} dias. Próximas: {calendario.map((d) => `${d.nome} (${dataBR(dataUTC(d.data))})`).join(", ")}.</p>
        )}
        {modeloData && datas.map((d) => {
          const emDias = Math.round((dataUTC(d.data).getTime() - dataUTC(hoje).getTime()) / DIA);
          const linhas: Linha[] = comWhatsapp.map((c) => {
            const texto = renderizar(modeloData.corpo, { primeiro_nome: primeiroNome(c.nome), nome: c.nome, escritorio: NOME_ESCRITORIO, data_comemorativa: d.votos });
            return {
              clienteId: c.id, nome: c.nome, quando: quando(d.data, emDias), texto, link: linkWhatsapp(c.contatos[0]!.valor, texto),
              enviadaEm: enviadaEm(c.id, "DATA_COMEMORATIVA", d.data, d.votos), templateId: modeloData.id, data: d.data,
            };
          });
          return (
            <section key={d.data}>
              <h3>{d.nome} — {dataBR(dataUTC(d.data))}</h3>
              <Tabela linhas={linhas} podeMarcar={podeMarcar} />
            </section>
          );
        })}
      </main>
    </>
  );
}
