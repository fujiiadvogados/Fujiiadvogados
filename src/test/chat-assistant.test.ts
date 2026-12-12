import { describe, expect, it } from "vitest";

import {
  classify,
  detectArea,
  normalize,
  scheduleEmailLink,
  scheduleMessage,
  scheduleWhatsappLink,
} from "@/lib/chat-assistant";
import { PHONE_E164_DIGITS } from "@/lib/site";

describe("chat-assistant", () => {
  it("normaliza acentos e pontuação", () => {
    expect(normalize("  Aposentadoria NEGADA!! ")).toBe("aposentadoria negada");
    expect(normalize("Endereço?")).toBe("endereco");
  });

  it("detecta a área pelo assunto", () => {
    expect(detectArea("meu pedido de aposentadoria foi negado pelo INSS")?.slug).toBe(
      "previdenciario",
    );
    expect(detectArea("fui demitido e não recebi o FGTS")?.slug).toBe("trabalhista");
    expect(detectArea("dúvida sobre ICMS da empresa")?.slug).toBe("tributario");
    expect(detectArea("arrendamento da fazenda")?.slug).toBe("agronegocio");
    expect(detectArea("meu voo foi cancelado")?.slug).toBe("consumidor");
    expect(detectArea("o plano de saude negou minha cirurgia")?.slug).toBe("saude");
    expect(detectArea("preciso de um remedio pelo SUS")?.slug).toBe("saude");
    expect(detectArea("quero fazer o inventário da herança")?.slug).toBe("civil");
    expect(detectArea("receita de bolo de cenoura")).toBeUndefined();
  });

  it("classifica intenções sem prometer resultado nem informar preço", () => {
    expect(classify("Vou ganhar a causa trabalhista?").kind).toBe("outcome");
    expect(classify("Quanto custa a consulta?").kind).toBe("fees");
    expect(classify("quero agendar").kind).toBe("schedule");
    expect(classify("onde fica o escritório?").kind).toBe("address");
    expect(classify("qual o telefone?").kind).toBe("contact");
    expect(classify("bom dia").kind).toBe("greeting");
    expect(classify("obrigado").kind).toBe("thanks");
    expect(classify("asdfgh").kind).toBe("unknown");
    const area = classify("problema com o INSS");
    expect(area.kind === "area" && area.area.slug).toBe("previdenciario");
  });

  it("monta a mensagem de agendamento para WhatsApp e e-mail", () => {
    const req = { name: " Maria ", subject: "Direito do Trabalho", summary: "Rescisão" };
    const msg = scheduleMessage(req);
    expect(msg).toContain("Meu nome é Maria e");
    expect(msg).toContain("Assunto: Direito do Trabalho.");
    expect(msg).toContain("Resumo: Rescisão");
    expect(scheduleMessage({ name: "João", subject: "Outro assunto" })).not.toContain("Resumo");

    const wa = scheduleWhatsappLink(req);
    expect(wa.startsWith(`https://wa.me/${PHONE_E164_DIGITS}?text=`)).toBe(true);
    expect(decodeURIComponent(wa.split("text=")[1]!)).toBe(msg);

    expect(scheduleEmailLink(req)).toMatch(/^mailto:atendimento@fujiiadvogados\.com\.br\?subject=/);
  });
});
