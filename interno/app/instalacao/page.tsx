import { prisma } from "@/lib/prisma";
import { FormularioInstalacao, FormularioRefazerSenhas } from "./formulario";
import { aindaSemUso } from "@/lib/instalacao";

export const metadata = { title: "Instalação — HRS Interno" };
export const dynamic = "force-dynamic";

/**
 * Tela de carga inicial pelo navegador. Publica (fora da triagem de sessao no
 * proxy), mas so faz algo com INSTALACAO_CODIGO definido na Vercel e com o
 * banco sem nenhuma conta. Ver app/instalacao/acoes.ts.
 */
export default async function Instalacao() {
  const ligada = (process.env["INSTALACAO_CODIGO"] ?? "").trim().length >= 32;
  const instalado = ligada ? (await prisma.usuario.count()) > 0 : false;
  const semUso = instalado ? await aindaSemUso() : false;

  return (
    <div className="entrada">
      <div className="folha">
        <div className="marca">
          <img src="/marca/hrs-logo.png" alt="HRS Advocacia &amp; Consultoria Jurídica" width={190} height={97} />
        </div>
        <hr className="regra-ouro" />
        {instalado && semUso ? (
          <FormularioRefazerSenhas />
        ) : !ligada || instalado ? (
          <div>
            <h1>Instalação</h1>
            <p>{instalado ? "O sistema já foi instalado." : "A instalação pelo navegador está desligada."}</p>
            <p><a href="/entrar">Ir para a tela de login</a></p>
          </div>
        ) : (
          <FormularioInstalacao />
        )}
      </div>
    </div>
  );
}
