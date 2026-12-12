/**
 * Feeds oficiais lidos pelo radar. Só domínios públicos oficiais
 * (.jus.br, .leg.br, .gov.br). Para incluir uma fonte, adicione aqui e confira
 * na prévia da Vercel em /api/public/verificar-fontes.
 */
export type RadarSource = { name: string; url: string };

export const RADAR_SOURCES: RadarSource[] = [
  { name: "STF · Notícias", url: "https://noticias.stf.jus.br/feed/" },
  { name: "STF · Notícias", url: "https://noticias.stf.jus.br/category/noticias-do-stf/feed/" },
  {
    name: "STJ · Notícias",
    url: "https://www.stj.jus.br/sites/portalp/Paginas/Comunicacao/Noticias/RSS.aspx",
  },
  {
    name: "STJ · Informativo",
    url: "https://processo.stj.jus.br/jurisprudencia/externo/InformativoFeed",
  },
  { name: "CNJ · Notícias", url: "https://www.cnj.jus.br/feed/" },
  {
    name: "Câmara · Direito e Justiça",
    url: "https://www.camara.leg.br/noticias/rss/dinamico/DIREITO-E-JUSTICA",
  },
  { name: "Câmara · Economia", url: "https://www.camara.leg.br/noticias/rss/dinamico/ECONOMIA" },
  { name: "Câmara · Saúde", url: "https://www.camara.leg.br/noticias/rss/dinamico/SAUDE" },
  {
    name: "Câmara · Trabalho e Previdência",
    url: "https://www.camara.leg.br/noticias/rss/dinamico/TRABALHO-E-PREVIDENCIA",
  },
  {
    name: "Câmara · Agropecuária",
    url: "https://www.camara.leg.br/noticias/rss/dinamico/AGROPECUARIA",
  },
  {
    name: "Câmara · Consumidor",
    url: "https://www.camara.leg.br/noticias/rss/dinamico/CONSUMIDOR",
  },
  { name: "Senado · Notícias", url: "https://www12.senado.leg.br/noticias/rss" },
  { name: "Gov.br · Justiça", url: "https://www.gov.br/pt-br/noticias/justica-e-seguranca/RSS" },
  {
    name: "Gov.br · Impostos",
    url: "https://www.gov.br/pt-br/noticias/financas-impostos-e-gestao-publica/RSS",
  },
  {
    name: "Gov.br · Trabalho e Previdência",
    url: "https://www.gov.br/pt-br/noticias/trabalho-e-previdencia/RSS",
  },
  {
    name: "Gov.br · Saúde",
    url: "https://www.gov.br/pt-br/noticias/saude-e-vigilancia-sanitaria/RSS",
  },
  {
    name: "Gov.br · Agricultura",
    url: "https://www.gov.br/pt-br/noticias/agricultura-e-pecuaria/RSS",
  },
  {
    name: "Gov.br · Assistência Social",
    url: "https://www.gov.br/pt-br/noticias/assistencia-social/RSS",
  },
  { name: "ANS · Notícias", url: "https://www.gov.br/ans/pt-br/assuntos/noticias/RSS" },
  {
    name: "Receita Federal · Notícias",
    url: "https://www.gov.br/receitafederal/pt-br/assuntos/noticias/RSS",
  },
  { name: "INSS · Notícias", url: "https://www.gov.br/inss/pt-br/assuntos/noticias/RSS" },
  { name: "INCRA · Notícias", url: "https://www.gov.br/incra/pt-br/assuntos/noticias/RSS" },
];

/** Domínios aceitos nos links dos itens. */
export function isOfficialHost(host: string): boolean {
  return /(^|\.)(jus\.br|leg\.br|gov\.br)$/.test(host);
}
