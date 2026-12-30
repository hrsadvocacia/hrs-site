import { describe, it } from "node:test";
import assert from "node:assert/strict";
import {
  aniversarioNoAno, aniversariosProximos, datasComemorativas, datasNaJanela, linkWhatsapp, primeiroNome,
  TEXTO_ANIVERSARIO, TEXTO_DATA_COMEMORATIVA,
} from "./felicitacoes.ts";
import { validarTexto } from "./compliance.ts";
import { renderizar, variaveisIndevidas } from "./variaveis.ts";

const c = (id: string, nascimento: string) => ({ id, nome: `Cliente ${id}`, nascimento });

describe("aniversários", () => {
  it("29/02 vira 28/02 em ano comum", () => {
    assert.equal(aniversarioNoAno("1990-02-29", 2027), "2027-02-28");
    assert.equal(aniversarioNoAno("1990-02-29", 2028), "2028-02-29");
  });
  it("lista de hoje até a janela, em ordem, atravessando o ano", () => {
    const r = aniversariosProximos([c("a", "1980-01-02"), c("b", "1985-12-30"), c("c", "1990-06-01"), c("d", "2000-12-31")], "2026-12-30", 3);
    assert.deepEqual(r.map((x) => [x.cliente.id, x.data, x.emDias]), [
      ["b", "2026-12-30", 0], ["d", "2026-12-31", 1], ["a", "2027-01-02", 3],
    ]);
  });
  it("aniversário que já passou não aparece", () => {
    assert.equal(aniversariosProximos([c("a", "1980-12-29")], "2026-12-30", 7).length, 0);
  });
});

describe("datas comemorativas", () => {
  it("Páscoa de 2027 é 28/03", () => {
    assert.ok(datasComemorativas(2027).some((d) => d.data === "2027-03-28" && d.nome === "Páscoa"));
  });
  it("janela pega Natal só a partir de 7 dias antes", () => {
    assert.equal(datasNaJanela("2027-12-17", 7).length, 0);
    assert.deepEqual(datasNaJanela("2027-12-18", 7).map((d) => d.nome), ["Natal"]);
    assert.deepEqual(datasNaJanela("2027-12-30", 7).map((d) => d.data), ["2028-01-01"]);
  });
});

describe("WhatsApp", () => {
  it("aceita celular com ou sem 55 e acrescenta o 9", () => {
    assert.equal(linkWhatsapp("(86) 99999-0000", "oi"), "https://wa.me/5586999990000?text=oi");
    assert.equal(linkWhatsapp("+55 62 98888-1111", "a b"), "https://wa.me/5562988881111?text=a%20b");
    assert.equal(linkWhatsapp("6288881111", "x"), "https://wa.me/5562988881111?text=x");
  });
  it("recusa fixo e número curto", () => {
    assert.equal(linkWhatsapp("(86) 3222-1111", "x"), null);
    assert.equal(linkWhatsapp("1234", "x"), null);
  });
  it("primeiro nome com só a inicial maiúscula", () => {
    assert.equal(primeiroNome("MARIA da silva"), "Maria");
  });
});

describe("textos padrão", () => {
  it("passam na validação e usam só variáveis permitidas", () => {
    assert.deepEqual(validarTexto(TEXTO_ANIVERSARIO), []);
    assert.deepEqual(validarTexto(TEXTO_DATA_COMEMORATIVA), []);
    assert.deepEqual(variaveisIndevidas(TEXTO_ANIVERSARIO, "ANIVERSARIO"), []);
    assert.deepEqual(variaveisIndevidas(TEXTO_DATA_COMEMORATIVA, "DATA_COMEMORATIVA"), []);
    const t = renderizar(TEXTO_DATA_COMEMORATIVA, { primeiro_nome: "Ana", escritorio: "HRS Advocacia", data_comemorativa: "um feliz Natal" });
    assert.ok(t.includes("um feliz Natal"));
  });
});
