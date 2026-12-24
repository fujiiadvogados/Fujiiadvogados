import { describe, expect, it } from "vitest";

import { autoReply, detectArea, normalize } from "@/lib/chat-autoreply";
import { AREAS } from "@/lib/areas";
import { EMAIL, PHONE_LABEL } from "@/lib/site";

const ask = (q: string) => autoReply(q, AREAS);

describe("chat-autoreply", () => {
  it("normaliza acentos e pontuação", () => {
    expect(normalize("  Qual o HORÁRIO?! ")).toBe("qual o horario");
  });

  it("responde horário, endereço e contato", () => {
    expect(ask("Qual o horário de funcionamento?")).toMatchObject({ kind: "answer" });
    expect(ask("Qual o horário de funcionamento?").text).toContain("8h às 18h");
    expect(ask("Onde fica o escritório?")).toMatchObject({ kind: "answer", map: true });
    const contact = ask("qual o telefone?");
    expect(contact).toMatchObject({ kind: "answer", whatsapp: true });
    expect(contact.text).toContain(PHONE_LABEL);
    expect(contact.text).toContain(EMAIL);
  });

  it("não anuncia preço", () => {
    const r = ask("Quanto custa uma consulta?");
    expect(r.kind).toBe("answer");
    expect(r.text).not.toMatch(/R\$\s*\d/);
  });

  it("inicia agendamento, com o assunto quando a pergunta cita uma área", () => {
    expect(ask("quero agendar um horário")).toMatchObject({ kind: "schedule" });
    expect(ask("Quero marcar uma reunião sobre minha aposentadoria")).toMatchObject({
      kind: "schedule",
      subject: "Direito Previdenciário",
    });
  });

  it("reconhece áreas pelo assunto sem dar orientação jurídica", () => {
    expect(detectArea("meu voo foi cancelado e perdi a bagagem", AREAS)?.slug).toBe("aereo");
    expect(detectArea("caí num golpe do pix", AREAS)?.slug).toBe("bancario");
    expect(detectArea("recebi uma execução fiscal da PGFN", AREAS)?.slug).toBe("execucoes-fiscais");
    expect(detectArea("o plano de saúde negou minha cirurgia", AREAS)?.slug).toBe("saude");
    const r = ask("O plano de saúde negou minha cirurgia, o que faço?");
    expect(r).toMatchObject({ kind: "answer", areaSlug: "saude" });
    expect(r.text).toContain("análise individual");
    expect(ask("quais áreas vocês atuam?").text).toContain("Direito Tributário");
  });

  it("encaminha à equipe o que não tem resposta pronta", () => {
    expect(ask("Meu vizinho construiu um muro, posso processar?")).toMatchObject({ kind: "team" });
    expect(ask("oi")).toMatchObject({ kind: "answer" });
  });
});
