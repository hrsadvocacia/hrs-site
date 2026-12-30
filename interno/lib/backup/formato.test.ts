import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { ArquivoInvalidoError, cifrarCopia, conferirFrase, decifrarCopia, FraseInvalidaError, identificador, ordemDeInsercao, type ConteudoCopia } from "./formato.ts";

const conteudo: ConteudoCopia = {
  formato: 1, geradoEm: "2026-12-30T20:00:00Z", migracoes: ["a", "b"],
  tabelas: { cliente: [{ id: "1", nome: "Fulano de Tal" }], processo: [] },
};
const FRASE = "minha frase de teste longa";

describe("cópia cifrada", () => {
  it("abre com a frase certa", () => {
    assert.deepEqual(decifrarCopia(cifrarCopia(conteudo, FRASE), FRASE), conteudo);
  });
  it("recusa frase errada e arquivo alterado", () => {
    const arq = cifrarCopia(conteudo, FRASE);
    assert.throws(() => decifrarCopia(arq, "outra frase qualquer"), FraseInvalidaError);
    const alterado = Buffer.from(arq);
    alterado[alterado.length - 1]! ^= 1;
    assert.throws(() => decifrarCopia(alterado, FRASE), FraseInvalidaError);
    assert.throws(() => decifrarCopia(Buffer.from("qualquer coisa que nao e copia de seguranca do sistema"), FRASE), ArquivoInvalidoError);
  });
  it("o nome do cliente não aparece no arquivo", () => {
    assert.ok(!cifrarCopia(conteudo, FRASE).toString("latin1").includes("Fulano"));
  });
  it("duas cópias do mesmo conteúdo saem diferentes (sal e iv novos)", () => {
    assert.notDeepEqual(cifrarCopia(conteudo, FRASE), cifrarCopia(conteudo, FRASE));
  });
  it("frase curta ou repetida é recusada", () => {
    assert.ok(conferirFrase("curta"));
    assert.ok(conferirFrase("aaaaaaaaaaaaaaaa"));
    assert.equal(conferirFrase(FRASE), null);
  });
});

describe("ordem de inserção", () => {
  it("referenciada antes de quem referencia, autorreferência ignorada", () => {
    const o = ordemDeInsercao(["parcela", "contrato", "cliente", "usuario"], [
      { tabela: "parcela", referencia: "contrato" }, { tabela: "contrato", referencia: "cliente" },
      { tabela: "cliente", referencia: "usuario" }, { tabela: "usuario", referencia: "usuario" },
    ]);
    assert.deepEqual(o, ["usuario", "cliente", "contrato", "parcela"]);
  });
  it("ciclo entre tabelas diferentes lança", () => {
    assert.throws(() => ordemDeInsercao(["a", "b"], [{ tabela: "a", referencia: "b" }, { tabela: "b", referencia: "a" }]));
  });
  it("identificador só aceita nome simples", () => {
    assert.equal(identificador("cliente"), '"cliente"');
    assert.throws(() => identificador('x"; drop'));
  });
});
