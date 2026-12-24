import { prisma } from "@/lib/prisma";

/**
 * Verdadeiro enquanto nenhuma conta foi usada: ninguem entrou e todas ainda
 * estao com a senha temporaria. E a janela em que refazer as senhas da
 * instalacao nao tira acesso de ninguem.
 */
export async function aindaSemUso(): Promise<boolean> {
  const usadas = await prisma.usuario.count({
    where: { OR: [{ ultimoLoginEm: { not: null } }, { exigeTrocaSenha: false }] },
  });
  return usadas === 0;
}
