import { describe, expect, it } from "vitest";

import { scheduleEmailLink, scheduleMessage, scheduleWhatsappLink } from "@/lib/chat-assistant";
import { PHONE_E164_DIGITS } from "@/lib/site";

describe("chat-assistant", () => {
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
