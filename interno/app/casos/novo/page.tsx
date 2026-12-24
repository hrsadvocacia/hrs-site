import { Cabecalho } from "@/app/cabecalho";
import { exigirPermissao } from "@/lib/sessao";
import { prisma } from "@/lib/prisma";
import { advogadosAtivos } from "@/app/clientes/advogados";
import { FormularioCaso } from "../formulario";

export const metadata = { title: "Novo caso — HRS Interno" };

export default async function NovoCaso({
  searchParams,
}: {
  searchParams: Promise<{ cliente?: string }>;
}) {
  const usuario = await exigirPermissao("processo", "criar");
  const { cliente } = await searchParams;
  const [clientes, advogados] = await Promise.all([
    prisma.cliente.findMany({ where: { ativo: true }, orderBy: { nome: "asc" }, select: { id: true, nome: true }, take: 2000 }),
    advogadosAtivos(),
  ]);
  const euAdvogo = advogados.some((a) => a.id === usuario.id);
  const doCliente = cliente
    ? await prisma.cliente.findUnique({ where: { id: cliente }, select: { advogadoResponsavelId: true, areas: true } }).catch(() => null)
    : null;

  return (
    <>
      <Cabecalho nome={usuario.nome} perfil={usuario.perfil} unidade={usuario.unidade} />
      <main>
        <h1>Novo caso</h1>
        <p className="legenda">O caso entra no quadro na etapa “Aguardando documentos”.</p>
        <FormularioCaso
          clientes={clientes}
          advogados={advogados}
          inicial={{
            clienteId: doCliente ? cliente! : "",
            responsavelId: doCliente?.advogadoResponsavelId ?? (euAdvogo ? usuario.id : ""),
            area: doCliente?.areas.length === 1 ? (doCliente.areas[0] ?? "") : "",
          }}
        />
      </main>
    </>
  );
}
