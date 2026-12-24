"use client";

import { useActionState } from "react";
import { instalar, refazerSenhas, type CredencialExibida, type EstadoInstalacao } from "./acoes";

export function FormularioInstalacao() {
  const [estado, enviar, pendente] = useActionState<EstadoInstalacao, FormData>(instalar, {});
  const valorDe = (c: string) => estado.valores?.[c] ?? "";

  if (estado.credenciais) return <Credenciais titulo="Sistema instalado" lista={estado.credenciais} />;

  return (
    <form action={enviar}>
      <h1>Instalação do sistema</h1>
      {estado.erro && <p className="aviso aviso-erro">{estado.erro}</p>}
      <p style={{ fontSize: ".9rem" }}>
        Cria a estrutura inicial e as contas. Funciona uma única vez, enquanto o sistema não tem nenhuma conta.
      </p>
      <label>
        <span>Código de instalação</span>
        <input name="codigo" type="password" autoComplete="off" required />
      </label>
      <label>
        <span>E-mail do Dr. Paulo</span>
        <input name="paulo" type="email" required defaultValue={valorDe("paulo")} />
      </label>
      <label>
        <span>E-mail da Dra. Adrielly</span>
        <input name="adrielly" type="email" required defaultValue={valorDe("adrielly")} />
      </label>
      <label>
        <span>E-mail da conta de Administração</span>
        <input name="admin" type="email" required defaultValue={valorDe("admin")} />
      </label>
      <label>
        <span>E-mail do Dr. Aluísio (em branco: sem conta)</span>
        <input name="aluisio" type="email" defaultValue={valorDe("aluisio")} />
      </label>
      <button type="submit" disabled={pendente}>{pendente ? "Instalando… (pode levar 1 minuto)" : "Instalar"}</button>
    </form>
  );
}

function Credenciais({ titulo, lista }: { titulo: string; lista: CredencialExibida[] }) {
  return (
    <div>
      <h1>{titulo}</h1>
      <p className="aviso aviso-atencao">
        Anote agora: estas senhas e códigos não aparecem de novo. Não envie por chat nem por e-mail;
        entregue pessoalmente. Cada pessoa troca a senha no primeiro acesso.
      </p>
      {lista.map((c) => (
        <div key={c.email} className="cartao" style={{ borderColor: "var(--ouro-medio)", marginBottom: "1rem" }}>
          <strong>{c.nome}</strong>
          <ul>
            <li>E-mail: <code>{c.email}</code></li>
            <li>Senha temporária: <code>{c.senhaTemporaria}</code></li>
          </ul>
          <p style={{ marginBottom: ".25rem" }}>2FA: escaneie no aplicativo autenticador (quem já escaneou não precisa de novo)</p>
          <img src={c.qrTotp} alt={`QR do 2FA de ${c.nome}`} width={180} height={180} />
          <p style={{ wordBreak: "break-all", fontSize: ".8rem" }}>
            Ou digite no aplicativo: <code>{c.uriTotp}</code>
          </p>
        </div>
      ))}
      <p><a href="/entrar">Ir para a tela de login</a></p>
    </div>
  );
}

/** Instalado, mas nenhuma conta usada ainda: refaz as senhas temporarias. */
export function FormularioRefazerSenhas() {
  const [estado, enviar, pendente] = useActionState<EstadoInstalacao, FormData>(refazerSenhas, {});

  if (estado.credenciais) return <Credenciais titulo="Senhas novas" lista={estado.credenciais} />;

  return (
    <form action={enviar}>
      <h1>Senhas da instalação</h1>
      {estado.erro && <p className="aviso aviso-erro">{estado.erro}</p>}
      <p style={{ fontSize: ".9rem" }}>
        O sistema já foi instalado, mas ninguém entrou ainda. Se as senhas temporárias não foram anotadas,
        gere senhas novas aqui com o mesmo código de instalação. O 2FA continua o mesmo.
      </p>
      <label>
        <span>Código de instalação</span>
        <input name="codigo" type="password" autoComplete="off" required />
      </label>
      <button type="submit" disabled={pendente}>{pendente ? "Gerando…" : "Gerar senhas novas"}</button>
      <p><a href="/entrar">Ir para a tela de login</a></p>
    </form>
  );
}
