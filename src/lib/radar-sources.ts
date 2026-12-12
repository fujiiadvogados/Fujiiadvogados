/**
 * Feeds oficiais lidos pelo radar. Só domínios públicos oficiais
 * (.jus.br, .leg.br, .gov.br). Para incluir uma fonte, adicione aqui e confira
 * na prévia da Vercel em /api/public/verificar-fontes.
 *
 * Conferido em 2026-12-12: STF (noticias.stf.jus.br) bloqueia a Vercel (HTTP 403) e as
 * pastas RSS do gov.br listam páginas internas em vez de notícias, por isso ficaram fora.
 */
export type RadarSource = { name: string; url: string };

export const RADAR_SOURCES: RadarSource[] = [
  {
    name: "STJ · Informativo de Jurisprudência",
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
    url: "https://www.camara.leg.br/noticias/rss/dinamico/TRABALHO-PREVIDENCIA-E-ASSISTENCIA",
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
];

/** Domínios aceitos nos links dos itens. */
export function isOfficialHost(host: string): boolean {
  return /(^|\.)(jus\.br|leg\.br|gov\.br)$/.test(host);
}
