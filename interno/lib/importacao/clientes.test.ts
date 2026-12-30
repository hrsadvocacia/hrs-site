import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { analisarPlanilha, areasDe, lerCsv, normalizarNome, unidadeDe } from "./clientes.ts";

describe("leitura do CSV", () => {
  it("aceita BOM, CRLF, aspas e ; dentro de aspas", () => {
    assert.deepEqual(lerCsv('\uFEFFa;b\r\n"x; y";"diz ""oi"""\r\n\r\n'), [["a", "b"], ["x; y", 'diz "oi"']]);
  });
  it("normaliza nome sem acento e sem pontuação", () => {
    assert.equal(normalizarNome("  José  da Silva-Júnior "), "jose da silva junior");
  });
});

describe("área e unidade", () => {
  it("reconhece áreas por extenso", () => {
    assert.deepEqual(areasDe("Cível e consumidor").areas, ["CIVEL"]);
    assert.deepEqual(areasDe("Previdenciário e família").areas, ["FAMILIA", "PREVIDENCIARIO"]);
    assert.deepEqual(areasDe("A definir"), { areas: [], desconhecida: false });
    assert.equal(areasDe("Astronáutica").desconhecida, true);
  });
  it("unidade por nome da cidade", () => {
    assert.equal(unidadeDe("Goiânia"), "GOIANIA");
    assert.equal(unidadeDe("timon/MA"), "TIMON");
    assert.equal(unidadeDe("Brasília"), null);
  });
});

describe("análise da planilha", () => {
  const csv = [
    "Nome;Área;Responsável;Unidade;Caso;Processos;Pro bono",
    "Fulana de Teste;Trabalhista;Paulo;Teresina;x Empresa Exemplo;0000001-00.2026.5.22.0001;",
    "Empresa Exemplo Ltda;Cível e consumidor;Adrielly;Goiânia;;;Sim",
    "fulana  de teste;Família;Paulo;;;;",
    ";Trabalhista;;;;;",
    "Beltrano Teste;Astronáutica;;Marte;;;",
  ].join("\n");
  const { linhas, erro } = analisarPlanilha(csv);
  it("lê as linhas com número da planilha", () => {
    assert.equal(erro, undefined);
    assert.equal(linhas.length, 5);
    assert.equal(linhas[0]!.linha, 2);
  });
  it("monta área, unidade, tipo de pessoa e observação", () => {
    assert.deepEqual(linhas[0]!.areas, ["TRABALHISTA"]);
    assert.equal(linhas[0]!.unidade, "TERESINA");
    assert.match(linhas[0]!.observacoes, /Processos: 0000001/);
    assert.equal(linhas[1]!.tipoPessoa, "JURIDICA");
    assert.match(linhas[1]!.observacoes, /pro bono/);
  });
  it("marca repetido, vazio e avisos", () => {
    assert.equal(linhas[2]!.erro, "Nome repetido na própria planilha.");
    assert.ok(linhas[3]!.erro);
    assert.equal(linhas[4]!.avisos.length, 2);
    assert.equal(linhas[4]!.erro, undefined);
  });
  it("sem coluna nome é recusado", () => {
    assert.ok(analisarPlanilha("x;y\n1;2").erro);
  });
});
