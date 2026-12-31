/*
 * Endereços que já existiram (ou que chegam com erro de digitação) e hoje dariam 404.
 * Só é consultado depois que o site responde 404: nunca interfere em página que existe.
 */

/** Áreas do site antigo que mudaram de nome ou foram reunidas em outra. */
const OLD_SITE_AREAS: Record<string, string> = {
  "credito-rural": "agronegocio",
  "endividamento-rural": "agronegocio",
  "direito-medico": "saude",
  "companhias-aereas": "aereo",
  concessionarias: "consumidor",
};

/** Subáreas do blog que mudaram de nome: a mais próxima ou, sem equivalente, a área. */
const OLD_BLOG_TOPICS: Record<string, string> = {
  "cobrancas-e-execucoes": "/blog/area/civil",
  "contratos-e-responsabilidade": "/blog/subarea/contratos-civis",
  "posse-e-propriedade": "/blog/area/civil",
  "emprego-e-rescisao": "/blog/area/trabalhista",
  "jornada-e-horas-extras": "/blog/area/trabalhista",
  "acidente-e-assedio": "/blog/subarea/acidente-fgts-competencia",
  terceirizacao: "/blog/subarea/terceirizacao-e-vinculo",
};

/** Páginas soltas: nomes comuns e endereços do blog de quando ele tinha site próprio. */
const PAGES: Record<string, string> = {
  "/index.html": "/",
  "/index.php": "/",
  "/home": "/",
  "/inicio": "/",
  "/contato": "/#contato",
  "/sobre": "/quem-somos",
  "/biblioteca": "/blog/biblioteca",
  "/rss.xml": "/blog/rss.xml",
  "/favicon.ico": "/favicon.png",
  // Endereço cortado, sem o nome da área, do tema ou da análise.
  "/blog/area": "/blog/biblioteca",
  "/blog/subarea": "/blog/biblioteca",
  "/blog/artigo": "/blog/biblioteca",
};

const NEVER = /^\/(api|assets|_serverFn|crm|og)(\/|$)/;

/**
 * Minúsculas, sem barras repetidas, sem pontuação colada no fim (link copiado de uma mensagem) e
 * sem "/index.html" ou ".html" (o site já foi publicado como arquivos, um por página).
 */
function tidy(pathname: string): string {
  let path = pathname;
  try {
    path = decodeURIComponent(pathname);
  } catch {
    // Codificação inválida: segue com o texto original.
  }
  // Só endereços simples: o que sobrar de estranho continua sendo 404.
  const clean = path
    .toLowerCase()
    .replace(/\/{2,}/g, "/")
    .replace(/[\s.,;:!?)\]}>"'”’*_/]+$/, "")
    .replace(/(\/index)?\.html$/, "");
  return clean || "/";
}

/** Endereço atual equivalente a um que deu 404, ou null se não houver. */
export function legacyRedirect(pathname: string): string | null {
  if (NEVER.test(pathname)) return null;
  const path = tidy(pathname);

  if (Object.hasOwn(PAGES, path)) return PAGES[path]!;

  const [, section, slug, ...rest] = path.replace(/^\/blog(?=\/)/, "").split("/");
  const inBlog = path.startsWith("/blog/");
  if (slug && rest.length === 0) {
    if (section === "areas" && !inBlog && Object.hasOwn(OLD_SITE_AREAS, slug)) {
      return `/areas/${OLD_SITE_AREAS[slug]}`;
    }
    if (section === "area" && Object.hasOwn(OLD_SITE_AREAS, slug)) {
      return `/blog/area/${OLD_SITE_AREAS[slug]}`;
    }
    if (section === "subarea" && Object.hasOwn(OLD_BLOG_TOPICS, slug)) {
      return OLD_BLOG_TOPICS[slug]!;
    }
    if (!inBlog && /^(area|subarea|artigo)$/.test(section ?? "") && /^[a-z0-9-]+$/.test(slug)) {
      return `/blog${path}`;
    }
  }

  return path !== pathname && /^\/[a-z0-9/-]*$/.test(path) ? path : null;
}
