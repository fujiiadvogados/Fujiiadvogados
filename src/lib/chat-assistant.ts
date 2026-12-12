/**
 * Regras do assistente de atendimento do site (chat).
 *
 * Funciona inteiramente no navegador, sem servidor e sem IA: responde com conteúdo
 * já publicado no site (áreas, endereço, horário e contatos) e encaminha o visitante
 * para a equipe pelo WhatsApp ou por e-mail. Nada do que é digitado é gravado ou enviado
 * a terceiros, a não ser que o próprio visitante clique para abrir o WhatsApp ou o e-mail.
 *
 * Ética da OAB (Código de Ética e Provimento 205/2021): o assistente não dá parecer sobre
 * casos concretos, não promete resultados, não informa preços e não faz captação ativa.
 */
import { AREAS, type Area } from "@/lib/areas";
import {
  ADDRESS_LINES,
  EMAIL,
  FIRM_NAME,
  OFFICE_HOURS,
  PHONE_LABEL,
  whatsappLink,
} from "@/lib/site";

/** Minúsculas, sem acentos e com espaços simples, para comparar palavras-chave. */
export function normalize(text: string): string {
  return text
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

/** Palavras-chave (já normalizadas) que indicam cada área de atuação. */
export const AREA_KEYWORDS: Record<string, string[]> = {
  tributario: [
    "tribut",
    "imposto",
    "icms",
    "irpf",
    "imposto de renda",
    "fisco",
    "fiscal",
    "receita federal",
    "pis",
    "cofins",
    "iss",
    "iptu",
    "sefaz",
  ],
  agronegocio: [
    "agro",
    "rural",
    "fazenda",
    "arrendamento",
    "parceria agricola",
    "safra",
    "produtor",
    "cpr",
    "georreferenciamento",
    "car ",
    "pecuaria",
    "agrario",
  ],
  previdenciario: [
    "inss",
    "aposentad",
    "previd",
    "beneficio",
    "auxilio",
    "bpc",
    "loas",
    "pensao por morte",
    "pericia",
  ],
  civil: [
    "contrato",
    "divorcio",
    "familia",
    "heranca",
    "inventario",
    "testamento",
    "aluguel",
    "locacao",
    "despejo",
    "usucapiao",
    "pensao alimenticia",
    "guarda",
    "execucao",
  ],
  consumidor: [
    "consumidor",
    "procon",
    "compra",
    "produto",
    "defeito",
    "cobranca indevida",
    "negativ",
    "serasa",
    "spc",
    "voo",
    "companhia aerea",
    "bagagem",
    "loja",
  ],
  trabalhista: [
    "trabalh",
    "demiss",
    "demitid",
    "rescis",
    "fgts",
    "hora extra",
    "horas extras",
    "carteira assinada",
    "emprego",
    "empregado",
    "patrao",
    "clt",
    "justa causa",
  ],
  saude: [
    "saude",
    "plano de saude",
    "convenio medico",
    " ans ",
    "medic",
    "hospital",
    "cirurgia",
    "tratamento",
    "remedio",
    " sus ",
    "erro medico",
    "clinica",
    "crm",
    "home care",
  ],
};

/** Área mais provável para o texto, ou `undefined` se nenhuma palavra-chave aparecer. */
export function detectArea(text: string): Area | undefined {
  const t = ` ${normalize(text)} `;
  let best: { area: Area; score: number } | undefined;
  for (const area of AREAS) {
    const keywords = AREA_KEYWORDS[area.slug] ?? [];
    const score = keywords.reduce((sum, kw) => (t.includes(kw) ? sum + 1 : sum), 0);
    if (score > 0 && (!best || score > best.score)) best = { area, score };
  }
  return best?.area;
}

export type Intent =
  | { kind: "greeting" }
  | { kind: "schedule" }
  | { kind: "address" }
  | { kind: "contact" }
  | { kind: "fees" }
  | { kind: "outcome" }
  | { kind: "areas" }
  | { kind: "area"; area: Area }
  | { kind: "thanks" }
  | { kind: "unknown" };

const has = (t: string, words: string[]) => words.some((w) => t.includes(w));

/** Classifica uma mensagem livre do visitante. A ordem das regras importa. */
export function classify(text: string): Intent {
  const t = ` ${normalize(text)} `;
  if (!t.trim()) return { kind: "unknown" };

  // Pedidos de garantia vêm antes das áreas: "vou ganhar a causa trabalhista?"
  if (has(t, ["garant", "vou ganhar", "ganhar a causa", "chance", "certeza", "quanto vou receber"]))
    return { kind: "outcome" };
  if (
    has(t, [
      "honorario",
      "preco",
      "valor da consulta",
      "quanto custa",
      "quanto cobra",
      "custo",
      "orcamento",
    ])
  )
    return { kind: "fees" };
  if (
    has(t, [
      "agendar",
      "agendamento",
      "marcar",
      "consulta",
      "atendimento",
      "reuniao",
      "falar com advogad",
    ])
  )
    return { kind: "schedule" };
  if (
    has(t, [
      "endereco",
      "onde fica",
      "localizacao",
      "como chegar",
      "horario",
      "funciona",
      "aberto",
      "mapa",
    ])
  )
    return { kind: "address" };
  if (has(t, ["telefone", "whatsapp", "zap", "e mail", "email", "contato", "ligar"]))
    return { kind: "contact" };

  const area = detectArea(text);
  if (area) return { kind: "area", area };

  if (has(t, ["areas", "area de atuacao", "o que voces fazem", "servicos", "especialidade"]))
    return { kind: "areas" };
  if (has(t, [" obrigad", " valeu", " tchau", " ate mais"])) return { kind: "thanks" };
  if (has(t, [" oi ", " ola ", " bom dia", " boa tarde", " boa noite", " hello"]))
    return { kind: "greeting" };
  return { kind: "unknown" };
}

/** Respostas fixas do assistente (texto revisável pelo escritório). */
export const REPLIES = {
  welcome: `Olá! Sou o assistente virtual da ${FIRM_NAME}. Posso apresentar nossas áreas de atuação, informar endereço e horário ou ajudar você a agendar um atendimento com a equipe.`,
  disclaimer:
    "As respostas aqui são informativas e não substituem a análise de um advogado. Não compartilhe documentos ou dados sensíveis neste chat.",
  address: `Atendemos em ${ADDRESS_LINES.join(", ")}. Horário: ${OFFICE_HOURS}`,
  contact: `Você pode falar com a equipe pelo WhatsApp ou telefone ${PHONE_LABEL}, ou pelo e-mail ${EMAIL}.`,
  fees: "Os honorários são combinados após entender o seu caso, de forma transparente e por escrito, seguindo o Código de Ética da OAB. Para isso, o primeiro passo é agendar um atendimento.",
  outcome:
    "Nenhum advogado pode garantir o resultado de um processo: cada caso depende das provas, dos documentos e do entendimento dos tribunais. Na conversa com a equipe, avaliamos com você os caminhos possíveis e os riscos envolvidos.",
  areas: "Atuamos nestas áreas. Escolha uma para saber mais:",
  thanks: "Por nada! Se precisar, é só chamar.",
  unknown:
    "Não consigo responder isso por aqui. Para dúvidas sobre o seu caso, o melhor é falar diretamente com a equipe. Posso ajudar a agendar?",
  askName: "Vamos agendar. Como você gostaria de ser chamado(a)?",
  askArea: "Obrigado! Sobre qual assunto você precisa de atendimento?",
  askSummary:
    "Se quiser, descreva o assunto em poucas palavras (sem dados sensíveis). Ou toque em “Pular”.",
  ready:
    "Pronto! Escolha como enviar sua mensagem para a equipe. Ela abre no seu WhatsApp ou e-mail, e você pode revisar antes de enviar.",
} as const;

export function areaReply(area: Area): string {
  return `${area.title}: ${area.text}`;
}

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
