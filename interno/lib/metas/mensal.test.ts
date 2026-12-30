import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { limitesDoMes, mesAnterior, mesSeguinte, painelDoMes } from "./mensal.ts";

describe("painel do mês", () => {
  const p = painelDoMes(
    [
      { valorCentavos: 100_000, area: "PREVIDENCIARIO", provisao: false },
      { valorCentavos: 300_000, area: "TRABALHISTA", provisao: false },
      { valorCentavos: 50_000, area: null, provisao: false },
      { valorCentavos: 900_000, area: "FAMILIA", provisao: true },
    ],
    [
      { area: "TRABALHISTA", comEntrada: false, origemCliente: "GOOGLE_ADS" },
      { area: "FAMILIA", comEntrada: true, origemCliente: "GOOGLE_ADS" },
      { area: "CIVEL", comEntrada: true, origemCliente: "INDICACAO" },
      { area: "TRABALHISTA", comEntrada: false, origemCliente: "SITE" },
    ],
    84_000,
    300_000,
  );
  it("separa o trabalhista e ignora provisão", () => {
    assert.equal(p.receitaSemTrabalhistaCentavos, 150_000);
    assert.equal(p.receitaTrabalhistaCentavos, 300_000);
    assert.equal(p.receitaSemAreaCentavos, 50_000);
    assert.equal(p.atingido, 0.5);
  });
  it("conta contratos, entrada e custo do anúncio por contrato", () => {
    assert.equal(p.contratos, 4);
    assert.equal(p.contratosTrabalhistas, 2);
    assert.equal(p.percentualComEntrada, 0.5);
    assert.equal(p.contratosGoogleAds, 2);
    assert.equal(p.custoPorContratoAdsCentavos, 42_000);
  });
  it("sem meta e sem contratos não divide por zero", () => {
    const v = painelDoMes([], [], 0, null);
    assert.equal(v.atingido, null);
    assert.equal(v.percentualComEntrada, null);
    assert.equal(v.custoPorContratoAdsCentavos, null);
  });
});

describe("meses", () => {
  it("vira o ano", () => {
    assert.deepEqual(limitesDoMes("2027-12"), { inicio: "2027-12-01", fim: "2028-01-01" });
    assert.equal(mesAnterior("2027-01"), "2026-12");
    assert.equal(mesSeguinte("2027-12"), "2028-01");
  });
});
