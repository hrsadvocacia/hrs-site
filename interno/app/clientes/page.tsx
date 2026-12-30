import Link from "next/link";
import { Cabecalho } from "@/app/cabecalho";
import { exigirPermissao } from "@/lib/sessao";
import { prisma } from "@/lib/prisma";
import { pode } from "@/lib/rbac";
import { formatarCpfCnpj } from "@/lib/documentos";
import { AREA_ATUACAO, ORIGEM_CLIENTE, UNIDADE, rotulo } from "@/lib/rotulos";
import type { AreaAtuacao, OrigemCliente, Prisma, Unidade } from "@/generated/prisma/client";
import { advogadosAtivos } from "./advogados";

export const metadata = { title: "Clientes — HRS Interno" };

const DIA = 24 * 60 * 60 * 1000;

interface Filtros {
  q?: string;
  area?: string;
  origem?: string;
  responsavel?: string;
  unidade?: string;
  ver?: string;
}

/** Monta o endereco da lista trocando um filtro e mantendo os outros. */
function comFiltro(atual: Filtros, mudanca: Partial<Filtros>): string {
  const p = new URLSearchParams();
  for (const [k, v] of Object.entries({ ...atual, ...mudanca })) if (v) p.set(k, v);
  const s = p.toString();
  return s ? `/clientes?${s}` : "/clientes";
}

export default async function Clientes({
  searchParams,
}: {
  searchParams: Promise<Filtros>;
}) {
  const usuario = await exigirPermissao("cliente", "ler");
  const filtros = await searchParams;
  const busca = (filtros.q ?? "").trim();
  const trintaDias = new Date(Date.now() - 30 * DIA);

  // Filtros vem da URL: um valor fora da lista e simplesmente ignorado.
  const where: Prisma.ClienteWhereInput = { AND: [] };
  const e = where.AND as Prisma.ClienteWhereInput[];
  if (busca) {
    const digitos = busca.replace(/\D/g, "");
    e.push({
      OR: [
        { nome: { contains: busca, mode: "insensitive" } },
        ...(digitos ? [{ cpfCnpj: { contains: digitos } }] : []),
        { contatos: { some: { valor: { contains: busca, mode: "insensitive" } } } },
        ...(digitos.length >= 4 && digitos !== busca ? [{ contatos: { some: { valor: { contains: digitos } } } }] : []),
        { enderecos: { some: { municipio: { contains: busca, mode: "insensitive" } } } },
      ],
    });
  }
  if (filtros.area && filtros.area in AREA_ATUACAO) {
    e.push({ areas: { has: filtros.area as AreaAtuacao } });
  }
  if (filtros.origem && filtros.origem in ORIGEM_CLIENTE) e.push({ origem: filtros.origem as OrigemCliente });
  if (filtros.unidade && filtros.unidade in UNIDADE) e.push({ unidadeResponsavel: filtros.unidade as Unidade });
  if (filtros.responsavel === "sem") e.push({ advogadoResponsavelId: null });
  else if (filtros.responsavel && /^[0-9a-f-]{36}$/i.test(filtros.responsavel)) e.push({ advogadoResponsavelId: filtros.responsavel });
  if (filtros.ver === "novos") e.push({ criadoEm: { gte: trintaDias } });
  if (filtros.ver === "incompletos") e.push({ OR: [{ areas: { isEmpty: true } }, { advogadoResponsavelId: null }] });

  const [clientes, advogados, total, novos, googleAds, incompletos] = await Promise.all([
    prisma.cliente.findMany({
      where,
      orderBy: { nome: "asc" },
      take: 100,
      select: {
        id: true,
        nome: true,
        cpfCnpj: true,
        origem: true,
        areas: true,
        unidadeResponsavel: true,
        ativo: true,
        advogadoResponsavel: { select: { nome: true } },
        _count: { select: { processos: true } },
      },
    }),
    advogadosAtivos(),
    prisma.cliente.count({ where: { ativo: true } }),
    prisma.cliente.count({ where: { ativo: true, criadoEm: { gte: trintaDias } } }),
    prisma.cliente.count({ where: { ativo: true, origem: "GOOGLE_ADS" } }),
    prisma.cliente.count({ where: { ativo: true, OR: [{ areas: { isEmpty: true } }, { advogadoResponsavelId: null }] } }),
  ]);

  const indicadores: [string, number, string][] = [
    ["Clientes ativos", total, comFiltro({}, {})],
    ["Novos em 30 dias", novos, comFiltro({}, { ver: "novos" })],
    ["Vindos do Google Ads", googleAds, comFiltro({}, { origem: "GOOGLE_ADS" })],
    ["Sem área ou responsável", incompletos, comFiltro({}, { ver: "incompletos" })],
  ];
  const filtrando = Boolean(busca || filtros.area || filtros.origem || filtros.responsavel || filtros.unidade || filtros.ver);

  return (
    <>
      <Cabecalho nome={usuario.nome} perfil={usuario.perfil} unidade={usuario.unidade} />
      <main>
        <h1>Clientes</h1>

        <div className="linha" style={{ flexWrap: "wrap", marginBottom: "1rem" }}>
          {indicadores.map(([nome, valor, href]) => (
            <Link key={nome} href={href} className="cartao" style={{ flex: "1 1 10rem", textDecoration: "none" }}>
              <div style={{ fontSize: "1.6rem", fontWeight: 600 }}>{valor}</div>
              <div className="legenda" style={{ margin: 0 }}>{nome}</div>
            </Link>
          ))}
        </div>

        <form className="acoes" style={{ marginBottom: "1.25rem", flexWrap: "wrap" }}>
          <input
            name="q"
            defaultValue={busca}
            placeholder="Nome, CPF/CNPJ, telefone ou cidade"
            style={{ maxWidth: 320 }}
          />
          <select name="area" defaultValue={filtros.area ?? ""} aria-label="Área">
            <option value="">Todas as áreas</option>
            {Object.entries(AREA_ATUACAO).map(([v, n]) => <option key={v} value={v}>{n}</option>)}
          </select>
          <select name="origem" defaultValue={filtros.origem ?? ""} aria-label="Origem">
            <option value="">Todas as origens</option>
            {Object.entries(ORIGEM_CLIENTE).map(([v, n]) => <option key={v} value={v}>{n}</option>)}
          </select>
          <select name="responsavel" defaultValue={filtros.responsavel ?? ""} aria-label="Advogado responsável">
            <option value="">Todos os advogados</option>
            {advogados.map((a) => <option key={a.id} value={a.id}>{a.nome}</option>)}
            <option value="sem">Sem responsável</option>
          </select>
          <select name="unidade" defaultValue={filtros.unidade ?? ""} aria-label="Unidade">
            <option value="">Todas as unidades</option>
            {Object.entries(UNIDADE).map(([v, n]) => <option key={v} value={v}>{n}</option>)}
          </select>
          {filtros.ver && <input type="hidden" name="ver" value={filtros.ver} />}
          <button type="submit" className="botao-secundario">Filtrar</button>
          {filtrando && <Link href="/clientes">Limpar</Link>}
          {pode(usuario.perfil, "cliente", "criar") && (
            <Link className="botao" href="/clientes/novo">Novo cliente</Link>
          )}
          {pode(usuario.perfil, "relatorioSocio", "exportar") && <Link className="botao-secundario" href="/clientes/importar">Importar planilha</Link>}
        </form>

        <p className="legenda">
          {clientes.length === 100
            ? "Mostrando os 100 primeiros. Refine a busca."
            : `${clientes.length} registro(s).`}
        </p>

        {clientes.length === 0 ? (
          <p className="vazio">Nenhum cliente encontrado.</p>
        ) : (
          <div className="rolagem">
            <table>
              <thead>
                <tr>
                  <th>Nome</th>
                  <th>CPF / CNPJ</th>
                  <th>Áreas</th>
                  <th>Responsável</th>
                  <th>Origem</th>
                  <th>Unidade</th>
                  <th>Processos</th>
                </tr>
              </thead>
              <tbody>
                {clientes.map((c) => (
                  <tr key={c.id}>
                    <td>
                      <Link href={`/clientes/${c.id}`}>{c.nome}</Link>
                      {!c.ativo && <> <span className="etiqueta">inativo</span></>}
                    </td>
                    <td>{formatarCpfCnpj(c.cpfCnpj)}</td>
                    <td>
                      {c.areas.length
                        ? c.areas.map((a) => <span key={a} className="etiqueta" style={{ marginRight: ".25rem" }}>{rotulo(AREA_ATUACAO, a)}</span>)
                        : "—"}
                    </td>
                    <td>{c.advogadoResponsavel?.nome ?? "—"}</td>
                    <td>{rotulo(ORIGEM_CLIENTE, c.origem)}</td>
                    <td>{rotulo(UNIDADE, c.unidadeResponsavel)}</td>
                    <td>{c._count.processos}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </main>
    </>
  );
}
