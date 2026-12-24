import { prisma } from "@/lib/prisma";

/** Socios e advogados ativos, na ordem do nome, para o campo de responsavel. */
export function advogadosAtivos() {
  return prisma.usuario.findMany({
    where: { ativo: true, perfil: { in: ["SOCIO", "ADVOGADO"] } },
    orderBy: { nome: "asc" },
    select: { id: true, nome: true },
  });
}
