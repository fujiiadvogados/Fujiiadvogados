/**
 * Textos e links do chat de atendimento do site: atendimento pelo WhatsApp, agendamento
 * (mensagem pronta para WhatsApp ou e-mail) e conversa com a equipe pela central do CRM.
 *
 * Perguntas digitadas recebem respostas automáticas institucionais (src/lib/chat-autoreply.ts);
 * dúvidas sobre o caso concreto são encaminhadas para a equipe. Ética da OAB (Provimento 205/2021): sem promessa de resultado nem captação ativa.
 */
import { EMAIL, FIRM_NAME, whatsappLink } from "@/lib/site";

/** Respostas fixas do assistente (texto revisável pelo escritório). */
export const REPLIES = {
  welcome: `Olá! Bem-vindo(a) à ${FIRM_NAME}. Digite sua dúvida ou escolha uma opção abaixo.`,
  askName: "Vamos agendar. Como você gostaria de ser chamado(a)?",
  askArea: "Obrigado! Sobre qual assunto você precisa de atendimento?",
  askSummary:
    "Se quiser, descreva o assunto em poucas palavras (sem dados sensíveis). Ou toque em “Pular”.",
  ready:
    "Pronto! Escolha como enviar sua mensagem para a equipe. Ela abre no seu WhatsApp ou e-mail, e você pode revisar antes de enviar.",
} as const;

export const OTHER_SUBJECT = "Outro assunto";

export type ScheduleRequest = { name: string; subject: string; summary?: string };

/** Texto que o visitante envia para a equipe (pré-preenchido no WhatsApp ou e-mail). */
export function scheduleMessage({ name, subject, summary }: ScheduleRequest): string {
  const lines = [
    `Olá! Meu nome é ${name.trim()} e gostaria de agendar um atendimento com a ${FIRM_NAME}.`,
    `Assunto: ${subject}.`,
  ];
  const s = summary?.trim();
  if (s) lines.push(`Resumo: ${s}`);
  lines.push("(Mensagem enviada pelo chat do site.)");
  return lines.join("\n");
}

export function scheduleWhatsappLink(req: ScheduleRequest): string {
  return whatsappLink(scheduleMessage(req));
}

export function scheduleEmailLink(req: ScheduleRequest): string {
  const subject = `Agendamento de atendimento — ${req.subject}`;
  return `mailto:${EMAIL}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(scheduleMessage(req))}`;
}

/** Limites dos campos digitados no chat. */
export const MAX_NAME = 80;
export const MAX_SUMMARY = 500;

/** Evento global para abrir o chat a partir de qualquer botão do site. */
export const OPEN_CHAT_EVENT = "fujii:open-chat";
export function openChat() {
  window.dispatchEvent(new Event(OPEN_CHAT_EVENT));
}
