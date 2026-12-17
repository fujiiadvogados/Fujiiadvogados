import { describe, expect, it } from "vitest";
import { CONTRACT_LIST, isContractIntent } from "@/lib/contract-intent";

describe("isContractIntent", () => {
  it.each([
    "Quero fechar contrato",
    "fechar contrato",
    "quero fechar conatrato",
    "Fechar o contrado",
    "quero contrata",
    "QUERO ASSINAR CONTRATO",
    "Quero contratar vocês",
  ])("reconhece %s", (t) => expect(isContractIntent(t)).toBe(true));

  it.each([
    "meu contrato de aluguel venceu",
    "o contrato foi fechado ontem",
    "quero entender um contrato",
    "quero fechar negócio",
    "o que é usucapião?",
  ])("ignora %s", (t) => expect(isContractIntent(t)).toBe(false));
});

describe("CONTRACT_LIST", () => {
  it("tem os 13 itens", () => {
    expect(CONTRACT_LIST).toMatch(/^Para prepararmos o seu contrato de honorários/);
    expect(CONTRACT_LIST).toContain("13. Assunto do caso");
  });
});
