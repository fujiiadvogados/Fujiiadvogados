import { getArea, type Article } from "./blog-meta";
import { plainText } from "./inline-links";
import { OFFICIAL_LINKS, type OfficialLink } from "./official-sources";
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
    area: "execucoes-fiscais",
    name: "Execução fiscal e dívida ativa",
    terms: ["execução fiscal", "dívida ativa", "cda", "certidão negativa", "pgfn"],
  },
  {
    slug: "defesas-na-execucao-fiscal",
    area: "execucoes-fiscais",
    name: "Embargos, exceção e penhoras",
    terms: [
      "embargos à execução",
      "exceção de pré-executividade",
      "penhora",
      "bloqueio",
      "redirecionamento",
      "prescrição intercorrente",
    ],
  },
  {
    slug: "parcelamento-e-transacao",
    area: "execucoes-fiscais",
    name: "Parcelamento e transação da dívida",
    terms: ["parcelamento", "transação tributária", "regularize", "refis"],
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
      "processo administrativo fiscal",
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
    slug: "contratos-bancarios",
    area: "bancario",
    name: "Contratos bancários e juros",
    terms: [
      "bancário",
      "banco",
      "instituições financeiras",
      "juros",
      "financiamento",
      "revisão de contrato",
    ],
  },
  {
    slug: "cartao-e-consignado",
    area: "bancario",
    name: "Cartão de crédito, consignado e superendividamento",
    terms: ["cartão de crédito", "consignado", "rmc", "superendividamento", "tarifa"],
  },
  {
    slug: "golpes-e-fraudes",
    area: "bancario",
    name: "Golpes, fraudes e Pix",
    terms: ["golpe", "fraude", "pix", "transação não reconhecida", "conta invadida"],
  },

  {
    slug: "atrasos-e-cancelamentos",
    area: "aereo",
    name: "Atrasos, cancelamentos e overbooking",
    terms: ["voo", "atraso", "cancelamento", "overbooking", "preterição", "companhia aérea"],
  },
  {
    slug: "bagagem-e-reembolso",
    area: "aereo",
    name: "Bagagem, reembolso e assistência",
    terms: ["bagagem", "extravio", "reembolso", "remarcação", "assistência material"],
  },

  {
    slug: "produtos-e-servicos",
    area: "consumidor",
    name: "Produtos, serviços e garantia",
    terms: ["produto", "serviço", "vício", "defeito", "garantia", "telefonia"],
  },
  {
    slug: "compras-pela-internet",
    area: "consumidor",
    name: "Compras pela internet",
    terms: ["compra online", "comércio eletrônico", "arrependimento", "entrega", "marketplace"],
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

  // Temas só do blog (Civil e Trabalho), fora das áreas do site.
  {
    slug: "responsabilidade-civil",
    area: "civil",
    name: "Responsabilidade civil e dano moral",
    terms: [
      "responsabilidade civil",
      "dano moral",
      "dano material",
      "dano estético",
      "indenização",
      "prescrição",
      "juros moratórios",
    ],
  },
  {
    slug: "contratos-civis",
    area: "civil",
    name: "Contratos, obrigações e locação",
    terms: ["contrato", "inadimplemento", "obrigação", "locação", "inquilinato", "aluguel"],
  },
  {
    slug: "personalidade-e-sucessao",
    area: "civil",
    name: "Imagem, honra e herdeiros",
    terms: ["imagem", "honra", "herdeiros", "falecimento", "herança", "pessoa jurídica"],
  },
  {
    slug: "terceirizacao-e-vinculo",
    area: "trabalhista",
    name: "Terceirização e vínculo de emprego",
    terms: [
      "terceirização",
      "terceirizada",
      "tomador",
      "vínculo",
      "pejotização",
      "responsabilidade subsidiária",
    ],
  },
  {
    slug: "negociacao-coletiva",
    area: "trabalhista",
    name: "Negociação coletiva e sindicatos",
    terms: [
      "convenção coletiva",
      "acordo coletivo",
      "norma coletiva",
      "negociado",
      "sindicato",
      "contribuição confederativa",
    ],
  },
  {
    slug: "acidente-fgts-competencia",
    area: "trabalhista",
    name: "Acidente de trabalho, FGTS e competência",
    terms: ["acidente de trabalho", "fgts", "pis", "competência", "justiça do trabalho"],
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
  return plainText(
    [
      a.title,
      a.excerpt,
      a.type,
      getArea(a.area)?.name,
      ...(a.topics ?? []).map((slug) => getTopic(slug)?.name ?? ""),
      ...a.references,
      ...a.sections.flatMap((s) => [
        s.heading,
        ...s.paragraphs,
        s.quote ?? "",
        ...(s.bullets ?? []),
      ]),
      ...(a.officialSources ?? []).map((s) => s.label),
    ].join(" "),
  );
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

export type LawHit = OfficialLink & { area: string };

const LAW_INDEX: { law: LawHit; text: string }[] = Object.entries(OFFICIAL_LINKS).flatMap(
  ([area, links]) => {
    // A lei também é encontrada pelo nome da área e pelos assuntos das subáreas.
    const context = [
      getArea(area)?.name ?? "",
      ...topics.filter((t) => t.area === area).flatMap((t) => [t.name, ...t.terms]),
    ].join(" ");
    return links.map((l) => ({ law: { ...l, area }, text: indexText(`${l.label} ${context}`) }));
  },
);

/**
 * Leis oficiais para a pesquisa da biblioteca: com área escolhida e sem busca, as leis
 * da área; com busca, as que têm todas as palavras (no nome da lei ou nos assuntos da área).
 * O nome da lei conta mais na ordem.
 */
export function searchLaws(words: string[], area?: string): LawHit[] {
  const pool = LAW_INDEX.filter((l) => !area || l.law.area === area);
  if (!words.length) return area ? pool.map((l) => l.law) : [];
  return pool
    .filter((l) => countMatches(l.text, words) === words.length)
    .map((l) => ({ law: l.law, score: countMatches(indexText(l.law.label), words) }))
    .sort((a, b) => b.score - a.score)
    .map((l) => l.law);
}
