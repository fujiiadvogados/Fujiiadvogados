/**
 * Feeds oficiais lidos pelo radar. Só domínios públicos oficiais
 * (.jus.br, .leg.br, .gov.br). Para incluir uma fonte, adicione aqui e confira
 * na prévia da Vercel em /api/public/verificar-fontes.
 *
 * Conferido em 2026-12-12: ficaram fora STF (bloqueia a Vercel, HTTP 403), INSS/INCRA (404), CNJ, TST e TRT23 (não entregam RSS à Vercel) e as pastas RSS do gov.br
 * (listam páginas internas em vez de notícias). Agência Brasil é a agência pública (EBC).
 * Em 2026-12-26 entraram STJ Notícias e as normas do Banco Central, conferidas na prévia.
 */
import type { RadarKind } from "./radar";

export type RadarSource = {
  name: string;
  url: string;
  kind?: RadarKind;
  /** Áreas fixas, para feeds que tratam de um só assunto. */
  areas?: string[];
  /** Junta o resumo ao título, para feeds cujo título é só o número da norma. */
  titleWithSummary?: boolean;
};

export const RADAR_SOURCES: RadarSource[] = [
  {
    name: "STJ · Informativo de Jurisprudência",
    url: "https://processo.stj.jus.br/jurisprudencia/externo/InformativoFeed",
    kind: "Jurisprudência",
  },
  { name: "STJ · Notícias", url: "https://res.stj.jus.br/hrestp-c-portalp/RSS.xml" },
  {
    name: "Banco Central · Normas",
    // Sem o parâmetro "ano" preenchido o feed vem vazio; radar.server.ts troca {ano} pelo ano atual.
    url: "https://www.bcb.gov.br/api/feed/app/normativos/normativos?ano={ano}",
    areas: ["bancario"],
    titleWithSummary: true,
  },
  {
    name: "Câmara · Direito e Justiça",
    url: "https://www.camara.leg.br/noticias/rss/dinamico/DIREITO-E-JUSTICA",
  },
  { name: "Câmara · Economia", url: "https://www.camara.leg.br/noticias/rss/dinamico/ECONOMIA" },
  { name: "Câmara · Saúde", url: "https://www.camara.leg.br/noticias/rss/dinamico/SAUDE" },
  {
    name: "Câmara · Agropecuária",
    url: "https://www.camara.leg.br/noticias/rss/dinamico/AGROPECUARIA",
  },
  {
    name: "Câmara · Consumidor",
    url: "https://www.camara.leg.br/noticias/rss/dinamico/CONSUMIDOR",
  },
  { name: "Senado · Notícias", url: "https://www12.senado.leg.br/noticias/rss" },
  {
    name: "Câmara · Previdência",
    url: "https://www.camara.leg.br/noticias/rss/dinamico/PREVIDENCIA",
  },
  { name: "Câmara · Trabalho", url: "https://www.camara.leg.br/noticias/rss/dinamico/TRABALHO" },
  {
    name: "Agência Brasil · Justiça",
    url: "https://agenciabrasil.ebc.com.br/rss/justica/feed.xml",
  },
  {
    name: "Agência Brasil · Economia",
    url: "https://agenciabrasil.ebc.com.br/rss/economia/feed.xml",
  },
  { name: "Agência Brasil · Geral", url: "https://agenciabrasil.ebc.com.br/rss/geral/feed.xml" },
  { name: "Agência Brasil · Saúde", url: "https://agenciabrasil.ebc.com.br/rss/saude/feed.xml" },
];

/** Domínios aceitos nos links dos itens. */
export function isOfficialHost(host: string): boolean {
  return /(^|\.)(jus\.br|leg\.br|gov\.br)$/.test(host) || host === "agenciabrasil.ebc.com.br";
}
