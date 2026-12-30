/**
 * Formato da cópia de segurança do sistema.
 *
 * O arquivo sai do sistema já cifrado e vai para o computador do sócio. A
 * chave vem de uma FRASE que só o sócio conhece (scrypt), e não da chave de
 * criptografia do sistema: quem tem o arquivo e a Vercel não tem a frase, e
 * quem tem a frase não tem o banco. Ninguém além do sócio vê a frase; ela
 * não é gravada em lugar nenhum.
 *
 *   "HRSBKP1\n" | sal (16) | iv (12) | etiqueta GCM (16) | gzip(JSON) cifrado
 *
 * Os dados que já eram cifrados no banco (dados de saúde, segredo do 2FA)
 * continuam cifrados dentro da cópia com a CHAVE_CRIPTOGRAFIA do sistema, que
 * não vai na cópia: ela fica no gerenciador de senhas do sócio.
 */
import { createCipheriv, createDecipheriv, createHash, randomBytes, scryptSync } from "node:crypto";
import { gunzipSync, gzipSync } from "node:zlib";

const MAGICO = Buffer.from("HRSBKP1\n", "ascii");
const SCRYPT = { N: 2 ** 15, r: 8, p: 1, maxmem: 64 * 1024 * 1024 } as const;
export const TAMANHO_MINIMO_FRASE = 12;

export interface ConteudoCopia {
  formato: 1;
  geradoEm: string;
  /** Migrações aplicadas no banco de origem, em ordem. */
  migracoes: string[];
  /** Linhas de cada tabela, como o Postgres as devolve em JSON. */
  tabelas: Record<string, unknown[]>;
}

export class FraseInvalidaError extends Error {
  constructor() {
    super("Não foi possível abrir a cópia: a frase está errada ou o arquivo foi alterado.");
    this.name = "FraseInvalidaError";
  }
}

export class ArquivoInvalidoError extends Error {
  constructor(motivo: string) {
    super(`O arquivo não é uma cópia de segurança do sistema (${motivo}).`);
    this.name = "ArquivoInvalidoError";
  }
}

export function conferirFrase(frase: string): string | null {
  if (frase.length < TAMANHO_MINIMO_FRASE) return `Use uma frase com pelo menos ${TAMANHO_MINIMO_FRASE} caracteres.`;
  if (new Set(frase).size < 6) return "A frase repete poucos caracteres diferentes. Use uma frase de verdade.";
  return null;
}

function chave(frase: string, sal: Buffer): Buffer {
  return scryptSync(frase.normalize("NFC"), sal, 32, SCRYPT);
}

export function cifrarCopia(conteudo: ConteudoCopia, frase: string): Buffer {
  const sal = randomBytes(16);
  const iv = randomBytes(12);
  const cifra = createCipheriv("aes-256-gcm", chave(frase, sal), iv);
  cifra.setAAD(MAGICO);
  const corpo = Buffer.concat([cifra.update(gzipSync(Buffer.from(JSON.stringify(conteudo), "utf8"))), cifra.final()]);
  return Buffer.concat([MAGICO, sal, iv, cifra.getAuthTag(), corpo]);
}

export function decifrarCopia(arquivo: Buffer, frase: string): ConteudoCopia {
  if (arquivo.length < MAGICO.length + 44 || !arquivo.subarray(0, MAGICO.length).equals(MAGICO)) {
    throw new ArquivoInvalidoError("cabeçalho desconhecido");
  }
  let p = MAGICO.length;
  const sal = arquivo.subarray(p, (p += 16));
  const iv = arquivo.subarray(p, (p += 12));
  const etiqueta = arquivo.subarray(p, (p += 16));
  const decifra = createDecipheriv("aes-256-gcm", chave(frase, sal), iv);
  decifra.setAAD(MAGICO);
  decifra.setAuthTag(etiqueta);
  let gz: Buffer;
  try {
    gz = Buffer.concat([decifra.update(arquivo.subarray(p)), decifra.final()]);
  } catch {
    throw new FraseInvalidaError();
  }
  const conteudo = JSON.parse(gunzipSync(gz).toString("utf8")) as ConteudoCopia;
  if (conteudo.formato !== 1 || typeof conteudo.tabelas !== "object" || !Array.isArray(conteudo.migracoes)) {
    throw new ArquivoInvalidoError("versão de formato desconhecida");
  }
  return conteudo;
}

export function sha256(dados: Buffer): string {
  return createHash("sha256").update(dados).digest("hex");
}

/**
 * Ordem de inserção que respeita as chaves estrangeiras: quem é referenciado
 * vem antes. Autorreferência não conta (o Postgres confere no fim do comando).
 * Lança se houver ciclo entre tabelas diferentes.
 */
export function ordemDeInsercao(tabelas: readonly string[], dependencias: ReadonlyArray<{ tabela: string; referencia: string }>): string[] {
  const pendentes = new Map(tabelas.map((t) => [t, new Set<string>()]));
  for (const d of dependencias) {
    if (d.tabela !== d.referencia && pendentes.has(d.tabela) && pendentes.has(d.referencia)) pendentes.get(d.tabela)!.add(d.referencia);
  }
  const ordem: string[] = [];
  while (pendentes.size > 0) {
    const prontas = [...pendentes].filter(([, deps]) => deps.size === 0).map(([t]) => t).sort();
    if (prontas.length === 0) throw new Error(`Ciclo de chaves estrangeiras entre: ${[...pendentes.keys()].join(", ")}`);
    for (const t of prontas) {
      ordem.push(t);
      pendentes.delete(t);
      for (const deps of pendentes.values()) deps.delete(t);
    }
  }
  return ordem;
}

/** Nome de tabela que vem do catálogo do Postgres, aceito só se for simples. */
export function identificador(nome: string): string {
  if (!/^[a-z_][a-z0-9_]*$/.test(nome)) throw new Error(`Nome de tabela inesperado: ${nome}`);
  return `"${nome}"`;
}
