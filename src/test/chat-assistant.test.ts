import { describe, expect, it } from "vitest";

import {
  GREETING,
  PRIVACY_NOTE,
  REPLIES,
  scheduleEmailLink,
  scheduleMessage,
  scheduleWhatsappLink,
} from "@/lib/chat-assistant";
import { PHONE_E164_DIGITS } from "@/lib/site";

describe("chat-assistant", () => {
  it("abre com a saudação única dos canais, sem aparência de robô", () => {
    expect(GREETING).toBe(
      "Olá! Aqui é do Fujii Advocacia & Consultoria Jurídica. Como posso te ajudar?",
    );
    expect(REPLIES.welcome).toBe(GREETING);
    for (const t of [REPLIES.welcome, PRIVACY_NOTE]) {
      expect(t).not.toMatch(/assistente|virtual|\bIA\b|concorda/i);
    }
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
