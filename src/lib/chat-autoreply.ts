/**
 * Respostas automáticas do chat para perguntas digitadas pelo visitante.
 *
 * Regras simples por palavras-chave, rodando só no navegador (sem IA, sem custo, sem envio de dados).
 * Só responde informações institucionais (horário, endereço, contato, áreas, agendamento, honorários).
 * Perguntas sobre o caso concreto vão para a equipe: o chat não dá orientação jurídica.
 * Ética da OAB (Provimento 205/2021): sem promessa de resultado, sem preço anunciado, sem captação.
 */
import { ADDRESS_LINES, EMAIL, FIRM_NAME, OFFICE_HOURS, PHONE_LABEL } from "@/lib/site";

export type AreaRef = { slug: string; title: string };

export type AutoReply =
  | { kind: "answer"; text: string; whatsapp?: boolean; map?: boolean; areaSlug?: string }
  /** Começa o agendamento (com o assunto já escolhido, se a pergunta citou uma área). */
  | { kind: "schedule"; text: string; subject?: string }
  /** Sem resposta pronta: encaminha a pergunta para a equipe. */
  | { kind: "team"; text: string };

export const AUTO_DISCLAIMER =
  "Respostas automáticas são apenas informativas e não substituem a análise de um advogado.";

/** Minúsculas, sem acentos e sem pontuação, para comparar palavras-chave. */
export function normalize(text: string): string {
  return text
    .toLowerCase()
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/[^a-z0-9\s]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

/** Palavras que indicam cada área (além do próprio nome da área). */
export const AREA_KEYWORDS: Record<string, string[]> = {
  tributario: [
    "tribut",
    "imposto",
    "fisco",
    "receita federal",
    "icms",
    "irpf",
    "sefaz",
    "autuacao",
  ],
  "execucoes-fiscais": [
    "execucao fiscal",
    "divida ativa",
    "pgfn",
    "procuradoria da fazenda",
    "penhora",
    "bloqueio",
    "embargos",
  ],
  agrario: [
    "agrari",
    "terra",
    "incra",
    "imovel rural",
    "propriedade rural",
    "arrendamento",
    "car ",
  ],
  agronegocio: ["agro", "rural", "fazenda", "safra", "produtor", "cpr", "cooperativa"],
  bancario: [
    "banco",
    "bancari",
    "emprestimo",
    "consignado",
    "cartao",
    "juros",
    "financiamento",
    "pix",
    "golpe",
  ],
  previdenciario: ["inss", "aposentad", "previdenc", "auxilio", "bpc", "loas", "pensao por morte"],
  aereo: ["voo", "aereo", "aerea", "bagagem", "passagem", "aeroporto", "overbooking"],
  saude: [
    "saude",
    "plano de saude",
    "medic",
    "cirurgia",
    "hospital",
    "tratamento",
    "remedio",
    "unimed",
    "sus",
    "erro medico",
  ],
  consumidor: [
    "consumidor",
    "procon",
    "compra",
    "produto",
    "nome sujo",
    "negativa",
    "serasa",
    "cobranca indevida",
    "plano de telefone",
  ],
};

type Rule = { keys: string[]; reply: (q: string) => AutoReply };

const has = (q: string, keys: string[]) =>
  keys.some((k) => (k.endsWith(" ") ? ` ${q} `.includes(` ${k}`) : q.includes(k)));

const RULES: Rule[] = [
  {
    keys: [
      "valor",
      "preco",
      "quanto custa",
      "honorario",
      "cobram",
      "custo",
      "gratis",
      "gratuit",
      "pagar",
    ],
    reply: () => ({
      kind: "answer",
      text: "Os honorários são definidos depois de entender o seu caso, de forma transparente e conforme a tabela da OAB/MT. Agende um atendimento para conversarmos.",
    }),
  },
  {
    keys: [
      "agendar",
      "agendamento",
      "marcar",
      "consulta",
      "reuniao",
      "horario disponivel",
      "atendimento presencial",
    ],
    reply: () => ({
      kind: "schedule",
      text: "Claro! Vamos agendar seu atendimento. Como você gostaria de ser chamado(a)?",
    }),
  },
  {
    keys: [
      "horario",
      "abre",
      "fecha",
      "funcionamento",
      "expediente",
      "sabado",
      "domingo",
      "feriado",
    ],
    reply: () => ({ kind: "answer", text: `Nosso horário de atendimento: ${OFFICE_HOURS}` }),
  },
  {
    keys: ["endereco", "onde fica", "localiza", "como chegar", "mapa", "escritorio fica", "rua"],
    reply: () => ({
      kind: "answer",
      text: `Estamos em ${ADDRESS_LINES.join(", ")}.`,
      map: true,
    }),
  },
  {
    keys: ["telefone", "whatsapp", "zap", "ligar", "contato", "email", "e mail", "falar com"],
    reply: () => ({
      kind: "answer",
      text: `Você pode falar com a equipe pelo WhatsApp ${PHONE_LABEL} ou pelo e-mail ${EMAIL}.`,
      whatsapp: true,
    }),
  },
  {
    keys: [
      "online",
      "on line",
      "distancia",
      "videochamada",
      "video chamada",
      "outra cidade",
      "outro estado",
      "remoto",
    ],
    reply: () => ({
      kind: "answer",
      text: "Sim. Atendemos presencialmente em Cuiabá (MT) e de forma remota para todo o Brasil.",
    }),
  },
];

const GREETINGS = ["oi", "ola", "bom dia", "boa tarde", "boa noite", "tudo bem", "e ai", "hello"];
const THANKS = ["obrigad", "valeu", "agradeco", "ok obrigado"];

/** Encontra a área citada na pergunta (pelo nome ou por palavras-chave). */
export function detectArea(question: string, areas: AreaRef[]): AreaRef | undefined {
  const q = normalize(question);
  return areas.find((a) => {
    const title = normalize(a.title).replace(/^direito (do |da |de )?/, "");
    return q.includes(title) || has(q, AREA_KEYWORDS[a.slug] ?? []);
  });
}

export function autoReply(question: string, areas: AreaRef[]): AutoReply {
  const q = normalize(question);
  if (!q) return { kind: "team", text: "" };

  const words = q.split(" ");
  if (words.length <= 4 && GREETINGS.some((g) => q === g || q.startsWith(`${g} `))) {
    return {
      kind: "answer",
      text: `Olá! Bem-vindo(a) à ${FIRM_NAME}. Pode digitar sua dúvida ou escolher uma das opções abaixo.`,
    };
  }
  if (words.length <= 5 && THANKS.some((t) => q.includes(t))) {
    return { kind: "answer", text: "Nós que agradecemos! Se precisar, é só escrever por aqui." };
  }

  for (const rule of RULES) {
    if (has(q, rule.keys)) {
      const r = rule.reply(q);
      // "Quero agendar sobre trabalho": agendamento com o assunto já preenchido.
      if (r.kind === "schedule") {
        const area = detectArea(question, areas);
        return area ? { ...r, subject: area.title } : r;
      }
      return r;
    }
  }

  if (has(q, ["area", "areas", "atuam", "atua com", "trabalham com", "especialidade"])) {
    return {
      kind: "answer",
      text: `Atuamos em: ${areas.map((a) => a.title).join(", ")}.`,
    };
  }

  const area = detectArea(question, areas);
  if (area) {
    return {
      kind: "answer",
      text: `O escritório atua em ${area.title}. Cada caso exige análise individual dos documentos, por isso a orientação é feita em atendimento com um advogado. Quer agendar?`,
      areaSlug: area.slug,
    };
  }

  return {
    kind: "team",
    text: "Obrigado pela pergunta! Ela precisa ser respondida pela nossa equipe, porque cada situação exige análise individual. Escolha como prefere enviar:",
  };
}
