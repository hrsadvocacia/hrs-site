import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { avaliarSemana, fimDaSemana, inicioDaSemana, percentual, projecaoDaMeta, somar, ultimasSemanas } from "./trafego.ts";

const metas = {
  investimentoSemanalCentavos: 21_000,
  contatosSemana: 20,
  contratosMinimo: 2,
  contratosMaximo: 3,
  honorarioMedioCentavos: 450_000,
};

describe("semanas", () => {
  it("começa na segunda-feira", () => {
    assert.equal(inicioDaSemana("2026-12-24"), "2026-12-21"); // quinta
    assert.equal(inicioDaSemana("2026-12-21"), "2026-12-21"); // segunda
    assert.equal(inicioDaSemana("2026-12-27"), "2026-12-21"); // domingo
    assert.equal(inicioDaSemana("2027-01-01"), "2026-12-28"); // vira o ano
  });
  it("termina no domingo", () => {
    assert.equal(fimDaSemana("2026-12-28"), "2027-01-03");
  });
  it("lista as semanas da mais nova para a mais antiga", () => {
    assert.deepEqual(ultimasSemanas("2026-12-24", 3), ["2026-12-21", "2026-12-14", "2026-12-07"]);
  });
  it("recusa data inválida", () => {
    assert.throws(() => inicioDaSemana("24/12/2026"));
  });
});

describe("avaliarSemana", () => {
  it("calcula conversão, custos e honorário esperado", () => {
    const r = avaliarSemana({ inicio: "2026-12-21", investimentoCentavos: 21_000, contatos: 20, contratos: 3 }, metas);
    assert.equal(r.conversao, 0.15);
    assert.equal(r.custoPorContatoCentavos, 1_050);
    assert.equal(r.custoPorContratoCentavos, 7_000);
    assert.equal(r.honorarioEsperadoCentavos, 1_350_000);
    assert.ok(Math.abs(r.retorno! - 1_350_000 / 21_000) < 1e-9);
    assert.equal(r.situacaoContatos, "dentro");
    assert.equal(r.situacaoContratos, "dentro");
  });
  it("marca abaixo e acima da meta", () => {
    const fraca = avaliarSemana({ inicio: "2026-12-21", investimentoCentavos: 21_000, contatos: 12, contratos: 1 }, metas);
    assert.equal(fraca.situacaoContatos, "abaixo");
    assert.equal(fraca.situacaoContratos, "abaixo");
    const forte = avaliarSemana({ inicio: "2026-12-21", investimentoCentavos: 21_000, contatos: 25, contratos: 4 }, metas);
    assert.equal(forte.situacaoContatos, "acima");
    assert.equal(forte.situacaoContratos, "acima");
  });
  it("não divide por zero", () => {
    const r = avaliarSemana({ inicio: "2026-12-21", investimentoCentavos: 0, contatos: 0, contratos: 0 }, metas);
    assert.equal(r.conversao, null);
    assert.equal(r.custoPorContatoCentavos, null);
    assert.equal(r.custoPorContratoCentavos, null);
    assert.equal(r.retorno, null);
    assert.equal(r.honorarioEsperadoCentavos, 0);
  });
});

describe("projecaoDaMeta", () => {
  it("traduz a meta em conversão e honorário", () => {
    const p = projecaoDaMeta(metas);
    assert.equal(p.conversaoMinima, 0.1);
    assert.equal(p.conversaoMaxima, 0.15);
    assert.equal(p.custoPorContatoCentavos, 1_050);
    assert.equal(p.custoPorContratoCentavos, 8_400); // 210 / 2,5
    assert.equal(p.honorarioEsperadoMinimoCentavos, 900_000);
    assert.equal(p.honorarioEsperadoMaximoCentavos, 1_350_000);
    assert.equal(p.honorarioEsperadoMesCentavos, 4_500_000); // 2,5 x 4 x 4.500
  });
});

describe("somar e percentual", () => {
  it("acumula semanas", () => {
    const t = somar([
      { inicio: "2026-12-14", investimentoCentavos: 21_000, contatos: 18, contratos: 2 },
      { inicio: "2026-12-21", investimentoCentavos: 21_000, contatos: 22, contratos: 3 },
    ]);
    assert.deepEqual(t, { investimentoCentavos: 42_000, contatos: 40, contratos: 5 });
  });
  it("formata percentual", () => {
    assert.equal(percentual(0.125), "13%");
    assert.equal(percentual(null), "—");
  });
});
