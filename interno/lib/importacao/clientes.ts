/**
 * Importação de clientes a partir de planilha (CSV com ";").
 *
 * Cabeçalho esperado (ordem livre, maiúsculas e acentos tanto faz):
 *   nome; area; responsavel; unidade; caso; processos; observacao; pro_bono
 * Só "nome" é obrigatório. "area" aceita o nome por extenso ("Cível e
 * consumidor", "Previdenciário"...). "responsavel" é o primeiro nome do
 * advogado. "unidade" é Goiânia, Teresina ou Timon.
 *
 * Funções puras: a tela usa as mesmas regras na prévia e na gravação, e a
 * gravação refaz a análise em vez de confiar no que a prévia devolveu.
 */

export type Area =
  | "TRABALHISTA" | "FAMILIA" | "PREVIDENCIARIO" | "IMOBILIARIO" | "CIVEL" | "EMPRESARIAL" | "TRIBUTARIO" | "CRIMINAL";
export type Unidade = "GOIANIA" | "TERESINA" | "TIMON";

export interface LinhaImportacao {
  linha: number;
  nome: string;
  tipoPessoa: "FISICA" | "JURIDICA";
  areas: Area[];
  responsavel: string;
  unidade: Unidade | null;
  observacoes: string;
  /** Erro que impede a importação da linha. */
  erro?: string;
  /** Aviso que não impede (ex.: área não reconhecida). */
  avisos: string[];
}

export const LIMITE_LINHAS = 500;

export function normalizarNome(nome: string): string {
  return nome.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, " ").trim();
}

/** CSV com ";" e aspas duplas. Aceita BOM e CRLF. */
export function lerCsv(texto: string): string[][] {
  const linhas: string[][] = [];
  let campo = "", linha: string[] = [], aspas = false;
  const t = texto.replace(/^\uFEFF/, "");
  for (let i = 0; i < t.length; i++) {
    const c = t[i]!;
    if (aspas) {
      if (c === '"' && t[i + 1] === '"') { campo += '"'; i++; }
      else if (c === '"') aspas = false;
      else campo += c;
    } else if (c === '"') aspas = true;
    else if (c === ";") { linha.push(campo); campo = ""; }
    else if (c === "\n" || c === "\r") {
      if (c === "\r" && t[i + 1] === "\n") i++;
      linha.push(campo); campo = "";
      if (linha.some((x) => x.trim() !== "")) linhas.push(linha);
      linha = [];
    } else campo += c;
  }
  linha.push(campo);
  if (linha.some((x) => x.trim() !== "")) linhas.push(linha);
  return linhas;
}

const AREAS: Array<[RegExp, Area]> = [
  [/trabalh/, "TRABALHISTA"], [/famil|sucess|alimento/, "FAMILIA"], [/previd|inss/, "PREVIDENCIARIO"],
  [/imobil/, "IMOBILIARIO"], [/civel|consumidor/, "CIVEL"], [/empresa/, "EMPRESARIAL"],
  [/tribut/, "TRIBUTARIO"], [/crimin|penal/, "CRIMINAL"],
];

export function areasDe(texto: string): { areas: Area[]; desconhecida: boolean } {
  const n = normalizarNome(texto);
  if (!n || n === "a definir" || n === "nao informado") return { areas: [], desconhecida: false };
  const areas = AREAS.filter(([re]) => re.test(n)).map(([, a]) => a);
  return { areas: [...new Set(areas)], desconhecida: areas.length === 0 };
}

export function unidadeDe(texto: string): Unidade | null {
  const n = normalizarNome(texto);
  if (n.startsWith("goian")) return "GOIANIA";
  if (n.startsWith("teresin")) return "TERESINA";
  if (n.startsWith("timon")) return "TIMON";
  return null;
}

const COLUNAS = ["nome", "area", "responsavel", "unidade", "caso", "processos", "observacao", "pro bono"] as const;

export function analisarPlanilha(texto: string): { linhas: LinhaImportacao[]; erro?: string } {
  const tabela = lerCsv(texto);
  if (tabela.length < 2) return { linhas: [], erro: "A planilha está vazia ou só tem o cabeçalho." };
  if (tabela.length - 1 > LIMITE_LINHAS) return { linhas: [], erro: `A planilha tem mais de ${LIMITE_LINHAS} linhas. Divida em partes.` };
  const cab = tabela[0]!.map((c) => normalizarNome(c).replace(/_/g, " "));
  const idx = Object.fromEntries(COLUNAS.map((c) => [c, cab.indexOf(c)])) as Record<(typeof COLUNAS)[number], number>;
  if (idx.nome < 0) return { linhas: [], erro: 'Falta a coluna "nome" no cabeçalho.' };
  const valor = (l: string[], c: (typeof COLUNAS)[number]) => (idx[c] >= 0 ? (l[idx[c]] ?? "").trim() : "");

  const vistos = new Set<string>();
  const linhas = tabela.slice(1).map((l, i): LinhaImportacao => {
    const nome = valor(l, "nome").replace(/\s+/g, " ");
    const avisos: string[] = [];
    const { areas, desconhecida } = areasDe(valor(l, "area"));
    if (desconhecida) avisos.push(`Área "${valor(l, "area")}" não reconhecida: fica sem área.`);
    const unidadeTexto = valor(l, "unidade");
    const unidade = unidadeDe(unidadeTexto);
    if (unidadeTexto && !unidade) avisos.push(`Unidade "${unidadeTexto}" não reconhecida.`);
    const partes = [
      valor(l, "caso") && `Caso: ${valor(l, "caso")}`,
      valor(l, "processos") && `Processos: ${valor(l, "processos")}`,
      /^s(im)?$/i.test(valor(l, "pro bono")) && "Atendimento pro bono.",
      valor(l, "observacao"),
    ].filter(Boolean);
    const linha: LinhaImportacao = {
      linha: i + 2,
      nome,
      tipoPessoa: /\b(ltda|eireli|s\.?\/?a|me|epp|mei)\b/i.test(nome) ? "JURIDICA" : "FISICA",
      areas,
      responsavel: valor(l, "responsavel"),
      unidade,
      observacoes: partes.join("\n"),
      avisos,
    };
    if (nome.length < 3) linha.erro = "Nome vazio ou curto demais.";
    else if (/^\d{3}\.?\d{3}\.?\d{3}-?\d{2}$/.test(nome)) linha.erro = "A coluna nome tem um CPF.";
    const chave = normalizarNome(nome);
    if (!linha.erro && vistos.has(chave)) linha.erro = "Nome repetido na própria planilha.";
    vistos.add(chave);
    return linha;
  });
  return { linhas };
}
