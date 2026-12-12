import { getArea, type Article } from "./content";
import { countMatches, indexText, searchWords } from "./text";

export { normalizeSearch } from "./text";

export type Topic = { slug: string; area: string; name: string; terms: string[] };

/**
 * Subáreas do blog. "terms" serve para ligar análises e atualizações oficiais
 * à subárea (comparação sem acentos, como início de palavra).
 */
export const topics: Topic[] = [
  {
    slug: "tributos-e-creditos",
    area: "tributario",
    name: "Tributos e recuperação de créditos",
    terms: ["icms", "pis", "cofins", "crédito tributário", "restituição", "compensação"],
  },
  {
    slug: "execucao-fiscal",
    area: "tributario",
    name: "Execução fiscal e dívida ativa",
    terms: ["execução fiscal", "dívida ativa", "penhora", "certidão negativa"],
  },
  {
    slug: "planejamento-e-defesa-fiscal",
    area: "tributario",
    name: "Planejamento e defesa em autuações",
    terms: [
      "planejamento tributário",
      "autuação",
      "auto de infração",
      "carf",
      "transação tributária",
    ],
  },
  {
    slug: "reforma-tributaria",
    area: "tributario",
    name: "Reforma tributária (IBS e CBS)",
    terms: ["reforma tributária", "ibs", "cbs", "imposto seletivo"],
  },

  {
    slug: "propriedade-rural",
    area: "agrario",
    name: "Propriedade e função social",
    terms: ["propriedade rural", "função social", "desapropriação", "reforma agrária"],
  },
  {
    slug: "arrendamento-e-parceria",
    area: "agrario",
    name: "Arrendamento e parceria rural",
    terms: ["arrendamento", "parceria rural", "contrato agrário"],
  },
  {
    slug: "regularizacao-fundiaria",
    area: "agrario",
    name: "Regularização de imóveis rurais",
    terms: ["regularização fundiária", "georreferenciamento", "car", "incra", "itr", "posse"],
  },

  {
    slug: "credito-e-cpr",
    area: "agronegocio",
    name: "Crédito rural e CPR",
    terms: ["cpr", "crédito rural", "barter", "plano safra", "pronaf"],
  },
  {
    slug: "recuperacao-produtor-rural",
    area: "agronegocio",
    name: "Recuperação judicial do produtor",
    terms: ["recuperação judicial", "produtor rural"],
  },
  {
    slug: "renegociacao-dividas-rurais",
    area: "agronegocio",
    name: "Renegociação de dívidas rurais",
    terms: ["renegociação", "dívida rural", "prorrogação", "securitização"],
  },

  {
    slug: "aposentadorias-e-revisoes",
    area: "previdenciario",
    name: "Aposentadorias e revisões",
    terms: ["aposentadoria", "revisão", "cnis", "tempo de contribuição"],
  },
  {
    slug: "beneficios-e-bpc",
    area: "previdenciario",
    name: "Benefícios por incapacidade e BPC",
    terms: ["incapacidade", "auxílio-doença", "bpc", "loas", "perícia"],
  },
  {
    slug: "pensao-por-morte",
    area: "previdenciario",
    name: "Pensão por morte",
    terms: ["pensão por morte", "dependente"],
  },

  {
    slug: "terceirizacao",
    area: "trabalhista",
    name: "Terceirização e responsabilidade",
    terms: ["terceirização", "subsidiária", "tomador"],
  },
  {
    slug: "emprego-e-rescisao",
    area: "trabalhista",
    name: "Emprego e verbas rescisórias",
    terms: ["rescisão", "verbas rescisórias", "vínculo de emprego", "fgts", "aviso prévio"],
  },
  {
    slug: "jornada-e-horas-extras",
    area: "trabalhista",
    name: "Jornada e horas extras",
    terms: ["jornada", "horas extras", "banco de horas", "intervalo"],
  },
  {
    slug: "acidente-e-assedio",
    area: "trabalhista",
    name: "Acidente de trabalho e assédio",
    terms: ["acidente de trabalho", "doença ocupacional", "assédio", "discriminação"],
  },

  {
    slug: "contratos-e-responsabilidade",
    area: "civil",
    name: "Contratos e responsabilidade civil",
    terms: [
      "contrato",
      "contratual",
      "responsabilidade civil",
      "indenização",
      "dano moral",
      "prescrição",
    ],
  },
  {
    slug: "posse-e-propriedade",
    area: "civil",
    name: "Posse, propriedade e imóveis",
    terms: ["posse", "usucapião", "propriedade", "imóvel", "condomínio", "locação"],
  },
  {
    slug: "cobrancas-e-execucoes",
    area: "civil",
    name: "Cobranças e execuções",
    terms: ["cobrança", "execução", "título executivo", "penhora", "monitória"],
  },

  {
    slug: "contratos-bancarios",
    area: "consumidor",
    name: "Contratos bancários",
    terms: [
      "bancário",
      "banco",
      "instituições financeiras",
      "juros",
      "financiamento",
      "superendividamento",
    ],
  },
  {
    slug: "produtos-e-servicos",
    area: "consumidor",
    name: "Produtos e serviços",
    terms: ["produto", "serviço", "vício", "defeito", "garantia", "voo", "telefonia"],
  },
  {
    slug: "cobranca-e-negativacao",
    area: "consumidor",
    name: "Cobrança e negativação indevidas",
    terms: [
      "cobrança indevida",
      "negativação",
      "cadastro de inadimplentes",
      "serasa",
      "repetição do indébito",
    ],
  },

  {
    slug: "planos-de-saude",
    area: "saude",
    name: "Planos de saúde e rol da ANS",
    terms: [
      "plano de saúde",
      "planos de saúde",
      "operadora",
      "rol da ans",
      "ans",
      "cobertura",
      "reajuste",
    ],
  },
  {
    slug: "sus-e-medicamentos",
    area: "saude",
    name: "SUS, medicamentos e tratamentos",
    terms: ["sus", "medicamento", "tratamento", "anvisa", "fornecimento"],
  },
  {
    slug: "responsabilidade-na-saude",
    area: "saude",
    name: "Responsabilidade civil e ética na saúde",
    terms: [
      "erro médico",
      "responsabilidade médica",
      "prontuário",
      "conselho de medicina",
      "cfm",
      "consentimento",
    ],
  },
];

export const getTopic = (slug: string) => topics.find((t) => t.slug === slug);

function articleText(a: Article): string {
  return [
    a.title,
    a.excerpt,
    a.type,
    getArea(a.area)?.name,
    ...(a.topics ?? []).map((slug) => getTopic(slug)?.name ?? ""),
    ...a.references,
    ...a.sections.flatMap((s) => [s.heading, ...s.paragraphs, s.quote ?? "", ...(s.bullets ?? [])]),
    ...(a.officialSources ?? []).map((s) => s.label),
  ].join(" ");
}

const TOPIC_INDEX = new Map(
  topics.map((t) => [t.slug, t.terms.map((term) => indexText(term).trim())]),
);

/** O texto (já indexado) trata de algum termo da subárea? */
export function textMatchesTopic(indexed: string, topic: Topic): boolean {
  return (TOPIC_INDEX.get(topic.slug) ?? []).some((term) => indexed.includes(` ${term}`));
}

/** A análise pertence à subárea: marcada explicitamente ou com termo da subárea no texto. */
export function articleInTopic(a: Article, topic: Topic): boolean {
  if (a.area !== topic.area) return false;
  if (a.topics?.includes(topic.slug)) return true;
  return textMatchesTopic(indexText(articleText(a)), topic);
}

type Filters = { query?: string; area?: string; topic?: string; kind?: string };

function applyFilters(articles: Article[], filters: Filters): Article[] {
  const topic = filters.topic ? getTopic(filters.topic) : undefined;
  return articles.filter((a) => {
    if (filters.area && a.area !== filters.area) return false;
    if (filters.kind && a.type !== filters.kind) return false;
    if (topic && !articleInTopic(a, topic)) return false;
    return true;
  });
}

/**
 * Busca na biblioteca: sem acentos, ignora palavras como "de"/"para" e
 * encontra singular e plural ("plano de saude" acha "Planos de saúde").
 * Retorna só as análises que têm todas as palavras, mais relevantes primeiro.
 */
export function searchLibrary(articles: Article[], filters: Filters): Article[] {
  const words = searchWords(filters.query ?? "");
  const list = applyFilters(articles, filters);
  if (!words.length) return list;
  return list
    .map((a) => {
      const title = indexText(`${a.title} ${a.excerpt}`);
      const full = indexText(articleText(a));
      return {
        a,
        all: countMatches(full, words) === words.length,
        score: countMatches(title, words),
      };
    })
    .filter((r) => r.all)
    .sort((x, y) => y.score - x.score)
    .map((r) => r.a);
}

/**
 * Sugestões quando a busca exata não acha nada: análises com pelo menos
 * uma das palavras, ordenadas pela quantidade de palavras encontradas.
 */
export function suggestLibrary(articles: Article[], filters: Filters): Article[] {
  const words = searchWords(filters.query ?? "");
  if (!words.length) return [];
  return applyFilters(articles, filters)
    .map((a) => ({ a, score: countMatches(indexText(articleText(a)), words) }))
    .filter((r) => r.score > 0)
    .sort((x, y) => y.score - x.score)
    .map((r) => r.a);
}
