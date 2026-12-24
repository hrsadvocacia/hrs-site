"use server";

import { createHash, timingSafeEqual } from "node:crypto";
import { headers } from "next/headers";
import QRCode from "qrcode";
import { prisma } from "@/lib/prisma";
import { ipDaRequisicao, registrarTentativa, POLITICA_LOGIN } from "@/lib/limite/servico";
import { executarCarga } from "@/prisma/carga";
import { decifrar, gerarHashSenha, gerarTokenAleatorio } from "@/lib/cripto";
import { uriTotp } from "@/lib/totp";
import { aindaSemUso } from "@/lib/instalacao";

export interface CredencialExibida {
  nome: string;
  email: string;
  senhaTemporaria: string;
  uriTotp: string;
  qrTotp: string;
}

export interface EstadoInstalacao {
  erro?: string;
  credenciais?: CredencialExibida[];
  valores?: Record<string, string>;
}

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/** Codigo de instalacao definido na Vercel (INSTALACAO_CODIGO), ou null. */
function codigoConfigurado(): string | null {
  const codigo = (process.env["INSTALACAO_CODIGO"] ?? "").trim();
  // Codigo curto demais nao protege nada: a tela fica desligada.
  return codigo.length >= 32 ? codigo : null;
}

function confere(informado: string, esperado: string): boolean {
  const a = createHash("sha256").update(informado).digest();
  const b = createHash("sha256").update(esperado).digest();
  return timingSafeEqual(a, b);
}

/**
 * Carga inicial pelo navegador, para quem nao vai abrir um terminal.
 *
 * So funciona enquanto o banco NAO tem nenhuma conta e a variavel
 * INSTALACAO_CODIGO (32+ caracteres) estiver definida na Vercel. Depois da
 * primeira carga a tela se desliga sozinha (ja existe conta), e a variavel
 * pode ser apagada. As senhas temporarias e os segredos TOTP aparecem so na
 * resposta desta acao, como no `npm run seed` — nada fica gravado em claro.
 */
export async function instalar(_anterior: EstadoInstalacao, dados: FormData): Promise<EstadoInstalacao> {
  const valores = {
    paulo: String(dados.get("paulo") ?? "").trim().toLowerCase(),
    adrielly: String(dados.get("adrielly") ?? "").trim().toLowerCase(),
    aluisio: String(dados.get("aluisio") ?? "").trim().toLowerCase(),
    admin: String(dados.get("admin") ?? "").trim().toLowerCase(),
  };

  const esperado = codigoConfigurado();
  if (!esperado) return { erro: "A instalação pelo navegador está desligada." };

  const decisao = await registrarTentativa("instalacao", ipDaRequisicao(await headers()), POLITICA_LOGIN);
  if (!decisao.permitido) {
    return { erro: `Muitas tentativas. Aguarde ${decisao.esperaSegundos} segundos.`, valores };
  }

  if (!confere(String(dados.get("codigo") ?? "").trim(), esperado)) {
    return { erro: "Código de instalação incorreto.", valores };
  }

  if ((await prisma.usuario.count()) > 0) {
    return { erro: "O sistema já foi instalado. Entre pela tela de login." };
  }

  for (const [campo, rotulo] of [["paulo", "Paulo"], ["adrielly", "Dra. Adrielly"], ["admin", "Administração"]] as const) {
    if (!EMAIL.test(valores[campo])) return { erro: `E-mail de ${rotulo} inválido.`, valores };
  }
  if (valores.aluisio && !EMAIL.test(valores.aluisio)) {
    return { erro: "E-mail do Dr. Aluísio inválido. Deixe em branco para não criar a conta.", valores };
  }
  const usados = [valores.paulo, valores.adrielly, valores.admin, valores.aluisio].filter(Boolean);
  if (new Set(usados).size !== usados.length) {
    return { erro: "Cada conta precisa de um e-mail diferente.", valores };
  }

  const emails: Record<string, string> = {
    SEED_EMAIL_PAULO: valores.paulo,
    SEED_EMAIL_ADRIELLY: valores.adrielly,
    SEED_EMAIL_ADMIN: valores.admin,
    SEED_EMAIL_ALUISIO: valores.aluisio || "-",
  };

  const { credenciais } = await executarCarga(prisma, { lerEmail: (chave) => emails[chave] });

  return {
    credenciais: await Promise.all(
      credenciais.map(async (c) => ({
        ...c,
        qrTotp: await QRCode.toDataURL(c.uriTotp, { margin: 1, width: 180 }),
      })),
    ),
  };
}

/**
 * Para quem fechou a tela da instalacao sem anotar as senhas temporarias.
 *
 * Com o mesmo codigo de instalacao, gera senhas temporarias NOVAS para todas
 * as contas e mostra de novo o QR do 2FA de cada uma. O segredo do 2FA e o
 * mesmo da instalacao: quem ja cadastrou o QR no aplicativo nao precisa
 * cadastrar de novo. So funciona enquanto nenhuma conta foi usada; depois,
 * a redefinicao e pela tela de Contas, pelo administrador.
 */
export async function refazerSenhas(_anterior: EstadoInstalacao, dados: FormData): Promise<EstadoInstalacao> {
  const esperado = codigoConfigurado();
  if (!esperado) return { erro: "A instalação pelo navegador está desligada." };

  const decisao = await registrarTentativa("instalacao", ipDaRequisicao(await headers()), POLITICA_LOGIN);
  if (!decisao.permitido) {
    return { erro: `Muitas tentativas. Aguarde ${decisao.esperaSegundos} segundos.` };
  }

  if (!confere(String(dados.get("codigo") ?? "").trim(), esperado)) {
    return { erro: "Código de instalação incorreto." };
  }

  if (!(await aindaSemUso())) {
    return { erro: "Alguma conta já foi usada. A senha agora é redefinida pela tela de Contas." };
  }

  const usuarios = await prisma.usuario.findMany({
    where: { ativo: true },
    orderBy: { criadoEm: "asc" },
    select: { id: true, nome: true, email: true, totpSegredoCifrado: true, totpVersaoChave: true },
  });

  const credenciais: CredencialExibida[] = [];
  for (const u of usuarios) {
    if (!u.totpSegredoCifrado || u.totpVersaoChave === null) continue;
    const segredo = decifrar(Buffer.from(u.totpSegredoCifrado), `totp:${u.id}`, u.totpVersaoChave);
    const senhaTemporaria = gerarTokenAleatorio(12);
    await prisma.usuario.update({
      where: { id: u.id },
      data: {
        senhaHash: gerarHashSenha(senhaTemporaria),
        senhaAtualizadaEm: new Date(),
        exigeTrocaSenha: true,
        tentativasFalhas: 0,
        bloqueadoAte: null,
      },
    });
    await prisma.sessao.deleteMany({ where: { usuarioId: u.id } });
    const uri = uriTotp(segredo, u.email);
    credenciais.push({
      nome: u.nome,
      email: u.email,
      senhaTemporaria,
      uriTotp: uri,
      qrTotp: await QRCode.toDataURL(uri, { margin: 1, width: 180 }),
    });
  }

  return { credenciais };
}
