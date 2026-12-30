import { Cabecalho } from "@/app/cabecalho";
import { exigirPermissao } from "@/lib/sessao";
import { prisma } from "@/lib/prisma";
import { dataHoraBR } from "@/lib/tempo";
import { Importacao } from "./formularios";
import { desfazerImportacao } from "./acoes";

export const metadata = { title: "Importar clientes — HRS Interno" };
export const dynamic = "force-dynamic";

export default async function ImportarClientes() {
  const usuario = await exigirPermissao("relatorioSocio", "exportar");
  const lotes = await prisma.importacaoClientes.findMany({
    orderBy: { criadoEm: "desc" }, take: 10,
    include: { criadoPor: { select: { nome: true } }, _count: { select: { clientes: true } } },
  });
  return (
    <>
      <Cabecalho nome={usuario.nome} perfil={usuario.perfil} unidade={usuario.unidade} />
      <main>
        <h1>Importar clientes de planilha</h1>
        <p className="legenda">
          Colunas: nome; area; responsavel; unidade; caso; processos; observacao; pro_bono. Só o nome é obrigatório.
          Quem já está cadastrado com o mesmo nome fica de fora.
        </p>
        <Importacao />

        {lotes.length > 0 && (
          <>
            <h2>Importações feitas</h2>
            <div className="rolagem">
              <table>
                <thead><tr><th>Quando</th><th>Quem</th><th>Clientes</th><th></th></tr></thead>
                <tbody>
                  {lotes.map((l) => (
                    <tr key={l.id}>
                      <td>{dataHoraBR(l.criadoEm)}</td>
                      <td>{l.criadoPor.nome}</td>
                      <td>{l.quantidade} importados{l.desfeitaEm ? `, ${l._count.clientes} mantidos` : ""}</td>
                      <td>
                        {l.desfeitaEm ? `desfeita em ${dataHoraBR(l.desfeitaEm)}` : (
                          <form action={desfazerImportacao}>
                            <input type="hidden" name="id" value={l.id} />
                            <label style={{ flexDirection: "row", gap: ".3rem", alignItems: "center" }}>
                              <input type="checkbox" name="confirmo" required style={{ width: "auto" }} /> <small>confirmo</small>
                            </label>
                            <button className="botao-secundario" type="submit">Desfazer</button>
                          </form>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <p className="legenda">Desfazer apaga só os clientes do lote que ainda não ganharam processo, contrato, caso, atendimento, documento ou mensagem.</p>
          </>
        )}
      </main>
    </>
  );
}
