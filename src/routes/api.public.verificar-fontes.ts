import { createFileRoute } from "@tanstack/react-router";
import { readRadar } from "@/lib/radar.server";
import { COURT_REPOSITORIES, OFFICIAL_LINKS } from "@/lib/official-sources";

/**
 * GET /api/public/verificar-fontes — diagnóstico das fontes do radar e dos links
 * oficiais. Só responde nas prévias e no desenvolvimento (não em produção).
 */
const CANDIDATES = [
  "https://www.camara.leg.br/noticias/rss/dinamico/AGROPECUARIA",
  "https://www.camara.leg.br/noticias/rss/ultimas-noticias",
  "https://www2.camara.leg.br/agencia/assinarRSS.html",
  "https://dadosabertos.camara.leg.br/api/v2/proposicoes?itens=1",
  "https://res.stj.jus.br/hrestp-c-portalp/RSS.xml",
  "https://www.bcb.gov.br/api/feed/sitebcb/sitefeeds/noticias",
  "https://www.bcb.gov.br/api/feed/app/normativos/normativos?ano=2026",
  "https://agenciabrasil.ebc.com.br/rss/ultimasnoticias/feed.xml",
  "https://agenciabrasil.ebc.com.br/rss/politica/feed.xml",
  "https://www.tst.jus.br/rss",
  "https://www.cnj.jus.br/feed/",
  "https://www12.senado.leg.br/noticias/rss",
];
async function probe(url: string) {
  const t = Date.now();
  try {
    const res = await fetch(url, {
      signal: AbortSignal.timeout(25000),
      headers: { "User-Agent": "Mozilla/5.0 (compatible; FujiiBiblioteca/1.0)" },
    });
    const body = await res.text();
    return {
      url,
      status: res.status,
      ms: Date.now() - t,
      len: body.length,
      body: body.slice(0, 1200),
    };
  } catch (e) {
    const err = e as Error & { cause?: { code?: string } };
    return { url, ms: Date.now() - t, error: err.message, code: err.cause?.code };
  }
}
async function check(url: string) {
  try {
    const res = await fetch(url, {
      method: "GET",
      redirect: "follow",
      signal: AbortSignal.timeout(8000),
      headers: { "User-Agent": "Mozilla/5.0 (compatible; FujiiBiblioteca/1.0)" },
    });
    return { url, status: res.status, final: res.url };
  } catch (e) {
    return { url, status: 0, error: e instanceof Error ? e.message : "erro" };
  }
}

export const Route = createFileRoute("/api/public/verificar-fontes")({
  server: {
    handlers: {
      GET: async ({ request }) => {
        if (process.env["VERCEL_ENV"] === "production")
          return new Response("Not found", { status: 404 });
        if (new URL(request.url).searchParams.has("candidatos"))
          return Response.json(await Promise.all(CANDIDATES.map(probe)));
        const radar = await readRadar(true);
        const links = [...COURT_REPOSITORIES, ...Object.values(OFFICIAL_LINKS).flat()];
        const linkStatus = await Promise.all(links.map((l) => check(l.url)));
        const byArea: Record<string, number> = {};
        for (const i of radar.items) for (const a of i.areas) byArea[a] = (byArea[a] ?? 0) + 1;
        return Response.json({
          sources: radar.sources,
          total: radar.items.length,
          byArea,
          links: linkStatus,
        });
      },
    },
  },
});
