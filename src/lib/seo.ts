import {
  ADDRESS,
  EMAIL,
  FIRM_NAME,
  MAPS_LINK,
  OFFICE_COORDS,
  PHONE_E164_DIGITS,
  SITE_URL,
  SOCIAL,
} from "./site";

const DEFAULT_SHARE_IMAGE = "/og/padrao.jpg";
const DESCRIPTION_MAX = 160;
const FIRM_ID = `${SITE_URL}/#escritorio`;

type JsonLd = Record<string, unknown>;

type PageHead = {
  title: string;
  description: string;
  /** Caminho da página, sem domínio (ex.: "/areas/saude"). Vira o endereço canônico. */
  path: string;
  /** Imagem de compartilhamento em public/og (1200x630). */
  image?: string;
  type?: "website" | "article";
  publishedTime?: string;
  modifiedTime?: string;
  jsonLd?: JsonLd[];
};

/** Corta no fim de uma palavra: o Google mostra cerca de 160 caracteres da descrição. */
export function clipDescription(text: string, max = DESCRIPTION_MAX): string {
  if (text.length <= max) return text;
  const cut = text.slice(0, max - 1);
  return `${cut.slice(0, cut.lastIndexOf(" ")).replace(/[\s,;:.–—-]+$/, "")}…`;
}

/** Endereço completo no domínio oficial (com www, que é o que a Vercel serve sem redirecionar). */
export const absoluteUrl = (path: string) => `${SITE_URL}${path}`;

/** Título, descrição, endereço canônico, cartões de compartilhamento e dados estruturados. */
export function pageHead({
  title,
  description,
  path,
  image = DEFAULT_SHARE_IMAGE,
  type = "website",
  publishedTime,
  modifiedTime,
  jsonLd = [],
}: PageHead) {
  const url = absoluteUrl(path);
  const summary = clipDescription(description);
  return {
    meta: [
      { title },
      { name: "description", content: summary },
      // Explícito para o Google não manter classificação antiga (soft 404/noindex) de páginas públicas.
      { name: "robots", content: "index, follow, max-image-preview:large" },
      { property: "og:title", content: title },
      { property: "og:description", content: summary },
      { property: "og:type", content: type },
      { property: "og:url", content: url },
      { property: "og:site_name", content: FIRM_NAME },
      { property: "og:locale", content: "pt_BR" },
      { property: "og:image", content: absoluteUrl(image) },
      { property: "og:image:width", content: "1200" },
      { property: "og:image:height", content: "630" },
      { name: "twitter:card", content: "summary_large_image" },
      { name: "twitter:image", content: absoluteUrl(image) },
      ...(publishedTime ? [{ property: "article:published_time", content: publishedTime }] : []),
      ...(modifiedTime ? [{ property: "article:modified_time", content: modifiedTime }] : []),
    ],
    links: [{ rel: "canonical", href: url }],
    scripts: jsonLd.map((data) => ({
      type: "application/ld+json",
      // "<" escapado: um texto com "</script>" não pode encerrar a tag.
      children: JSON.stringify({ "@context": "https://schema.org", ...data }).replace(
        /</g,
        "\\u003c",
      ),
    })),
  };
}

/** Acrescenta o endereço do feed RSS do blog, para leitores e buscadores o encontrarem. */
export function withFeed(head: ReturnType<typeof pageHead>) {
  return {
    ...head,
    links: [
      ...head.links,
      {
        rel: "alternate",
        type: "application/rss+xml",
        title: "Biblioteca Jurídica Fujii",
        href: absoluteUrl("/blog/rss.xml"),
      },
    ],
  };
}

export const firmJsonLd = (): JsonLd => ({
  "@type": "LegalService",
  "@id": FIRM_ID,
  name: FIRM_NAME,
  description: "FUJII ADVOCACIA & CONSULTORIA JURÍDICA",
  url: `${SITE_URL}/`,
  image: absoluteUrl(DEFAULT_SHARE_IMAGE),
  logo: absoluteUrl("/favicon.png"),
  telephone: `+${PHONE_E164_DIGITS}`,
  email: EMAIL,
  areaServed: "BR",
  address: {
    "@type": "PostalAddress",
    streetAddress: `${ADDRESS.street} — ${ADDRESS.neighborhood}`,
    addressLocality: ADDRESS.city,
    addressRegion: ADDRESS.stateCode,
    addressCountry: ADDRESS.countryCode,
  },
  geo: {
    "@type": "GeoCoordinates",
    latitude: OFFICE_COORDS.lat,
    longitude: OFFICE_COORDS.lng,
  },
  // Mesmo horário de OFFICE_HOURS (site.ts).
  openingHours: "Mo-Fr 08:00-18:00",
  hasMap: MAPS_LINK,
  sameAs: [SOCIAL.facebook, SOCIAL.instagram, SOCIAL.threads, SOCIAL.tiktok],
});

export const websiteJsonLd = (): JsonLd => ({
  "@type": "WebSite",
  name: FIRM_NAME,
  url: `${SITE_URL}/`,
  inLanguage: "pt-BR",
  publisher: { "@id": FIRM_ID },
});

/** Trilha de navegação, da página mais geral para a atual. */
export const breadcrumbJsonLd = (items: { name: string; path: string }[]): JsonLd => ({
  "@type": "BreadcrumbList",
  itemListElement: items.map((item, i) => ({
    "@type": "ListItem",
    position: i + 1,
    name: item.name,
    item: absoluteUrl(item.path),
  })),
});

export const faqJsonLd = (faq: { q: string; a: string }[]): JsonLd => ({
  "@type": "FAQPage",
  mainEntity: faq.map((f) => ({
    "@type": "Question",
    name: f.q,
    acceptedAnswer: { "@type": "Answer", text: f.a },
  })),
});

export const blogPostingJsonLd = (post: {
  title: string;
  description: string;
  path: string;
  image: string;
  section: string;
  published: string;
  modified?: string | undefined;
}): JsonLd => {
  const firm = { "@type": "Organization", "@id": FIRM_ID, name: FIRM_NAME, url: `${SITE_URL}/` };
  return {
    "@type": "BlogPosting",
    headline: post.title,
    description: post.description,
    mainEntityOfPage: absoluteUrl(post.path),
    image: absoluteUrl(post.image),
    articleSection: post.section,
    datePublished: post.published,
    dateModified: post.modified ?? post.published,
    inLanguage: "pt-BR",
    author: firm,
    publisher: firm,
  };
};

/*
 * Cache na rede da Vercel para páginas públicas (iguais para todo visitante): a página sai do
 * servidor mais próximo, sem esperar a função. O navegador sempre confere de novo (max-age=0);
 * cada publicação na Vercel limpa o cache, e uma análise agendada aparece em até alguns minutos
 * depois da primeira visita do dia.
 */
export const publicPageHeaders = () => ({
  "Cache-Control": "public, max-age=0, s-maxage=300, stale-while-revalidate=86400",
});
