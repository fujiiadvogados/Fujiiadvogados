/*
 * Áreas, tipos e datas do blog, sem o texto das análises (que fica em content.ts).
 * Páginas e componentes devem importar daqui: importar de content.ts leva o texto de todas
 * as análises para o JavaScript que o visitante baixa.
 */
export type Area = { slug: string; name: string; short: string; description: string };

/** Áreas definitivas do blog e do site (decisão do Dr. Domingos em 2026-12-23), nesta ordem. */
export const areas: Area[] = [
  {
    slug: "tributario",
    name: "Direito Tributário e Processo Tributário",
    short: "Tributário",
    description:
      "Tributos, planejamento, autuações, processo administrativo fiscal e recuperação de créditos.",
  },
  {
    slug: "execucoes-fiscais",
    name: "Execuções Fiscais",
    short: "Execuções Fiscais",
    description:
      "Dívida ativa, embargos, exceção de pré-executividade, penhoras e redirecionamento.",
  },
  {
    slug: "agrario",
    name: "Direito Agrário",
    short: "Agrário",
    description:
      "Propriedade rural, função social, regularização fundiária, arrendamento e parceria.",
  },
  {
    slug: "agronegocio",
    name: "Direito do Agronegócio",
    short: "Agronegócio",
    description:
      "CPR, crédito rural, contratos do agro, recuperação judicial do produtor e cadeias produtivas.",
  },
  {
    slug: "bancario",
    name: "Direito Bancário",
    short: "Bancário",
    description:
      "Contratos bancários, juros, consignados, cartão de crédito, superendividamento e fraudes.",
  },
  {
    slug: "previdenciario",
    name: "Direito Previdenciário",
    short: "Previdência",
    description: "Aposentadorias, benefícios por incapacidade, BPC/LOAS e revisões.",
  },
  {
    slug: "aereo",
    name: "Direito Aéreo",
    short: "Aéreo",
    description: "Atrasos e cancelamentos de voos, overbooking, bagagens e reembolsos.",
  },
  {
    slug: "saude",
    name: "Direito da Saúde",
    short: "Saúde",
    description:
      "Planos de saúde, rol da ANS, acesso a tratamentos, responsabilidade civil e ética profissional.",
  },
  {
    slug: "consumidor",
    name: "Direito do Consumidor",
    short: "Consumidor",
    description:
      "Relações de consumo, cobranças indevidas, compras pela internet e vícios de produto.",
  },
];

/**
 * Temas só do blog (Civil e Trabalho), por decisão do Dr. Domingos (2026-12-24): no blog são
 * áreas completas (página /blog/area, subáreas, súmulas e teses, radar, biblioteca e sitemap),
 * mas ficam fora das áreas do site (menus, carrossel, páginas /areas e home do site).
 */
export const retiredAreas: Area[] = [
  {
    slug: "civil",
    name: "Direito Civil",
    short: "Civil",
    description: "Contratos, responsabilidade civil, obrigações, posse e propriedade.",
  },
  {
    slug: "trabalhista",
    name: "Direito do Trabalho",
    short: "Trabalho",
    description: "Relações de emprego, verbas rescisórias, terceirização e reforma trabalhista.",
  },
];

/**
 * Atualização de um artigo depois de publicado (ex.: nova lei, novo julgamento).
 * Entra por PR revisado pelo Dr. Domingos; o merge publica. A fonte deve ser oficial
 * (lei consolidada, DOU, acórdão, ata), nunca só notícia.
 */
export type Revision = {
  /** AAAA-MM-DD */
  date: string;
  /** O que mudou no artigo, em uma ou duas frases. */
  summary: string;
  source: { label: string; url: string };
};

export type Section = { heading: string; paragraphs: string[]; quote?: string; bullets?: string[] };
export type Article = {
  /**
   * Publicação automática: "publicado" entra no ar sozinho na data de "date"
   * (fuso de Cuiabá); data futura = agendado. "rascunho" só aparece nas prévias da Vercel.
   * Os 7 primeiros artigos foram publicados por decisão do Dr. Domingos em 2026-12-12;
   * o de Direito Médico e da Saúde entrou como rascunho, aguardando revisão.
   */
  status?: "rascunho" | "publicado";
  slug: string;
  area: string;
  title: string;
  excerpt: string;
  date: string;
  readMinutes: number;
  type: "Análise" | "Jurisprudência" | "Súmula" | "Tese";
  references: string[];
  sections: Section[];
  officialSources?: { label: string; url: string }[];
  /** Histórico de atualizações após a publicação (mais antiga primeiro). */
  revisions?: Revision[];
  unreviewed?: boolean;
  /** Subáreas do blog (slugs de src/lib/library-search.ts) a que a análise pertence. */
  topics?: string[];
};

/** Todas as áreas do blog: as 9 do site e, depois, os temas só do blog (Civil e Trabalho). */
export const blogAreas: Area[] = [...areas, ...retiredAreas];

export const getArea = (slug: string) =>
  areas.find((a) => a.slug === slug) ?? retiredAreas.find((a) => a.slug === slug);
/** A área está na lista atual (não é uma das que saíram). */
export const isActiveArea = (slug: string) => areas.some((a) => a.slug === slug);
export const formatDate = (d: string) =>
  new Date(d + "T12:00:00").toLocaleDateString("pt-BR", {
    day: "2-digit",
    month: "long",
    year: "numeric",
  });

/** Data da atualização mais recente já em vigor (até hoje), ou undefined se o artigo nunca foi atualizado. */
export function lastRevisionDate(
  article: Pick<Article, "date" | "revisions">,
  today: string = todayInCuiaba(),
): string | undefined {
  const datas = (article.revisions ?? [])
    .map((r) => r.date)
    .filter((d) => d > article.date && d <= today)
    .sort();
  return datas.at(-1);
}

/** Atualizações já em vigor, da mais recente para a mais antiga. */
export function visibleRevisions(
  article: Pick<Article, "revisions">,
  today: string = todayInCuiaba(),
): Revision[] {
  return (article.revisions ?? [])
    .filter((r) => r.date <= today)
    .sort((a, b) => b.date.localeCompare(a.date));
}

/** Data de hoje no fuso de Cuiabá, no formato AAAA-MM-DD. */
export function todayInCuiaba(now: Date = new Date()): string {
  return now.toLocaleDateString("en-CA", { timeZone: "America/Cuiaba" });
}
