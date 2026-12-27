import { createFileRoute } from "@tanstack/react-router";
import { readRadar } from "@/lib/radar.server";
import { readDecisions } from "@/lib/decisions.server";
import { readLaws } from "@/lib/laws.server";
import { COURT_REPOSITORIES, OFFICIAL_LINKS } from "@/lib/official-sources";

/**
 * GET /api/public/verificar-fontes — diagnóstico das fontes do radar e dos links
 * oficiais. Só responde nas prévias e no desenvolvimento (não em produção).
 */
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
      GET: async () => {
        if (process.env["VERCEL_ENV"] === "production")
          return new Response("Not found", { status: 404 });
        const radar = await readRadar(true);
        const links = [...COURT_REPOSITORIES, ...Object.values(OFFICIAL_LINKS).flat()];
        const [linkStatus, decisions, laws, stf] = await Promise.all([
          Promise.all(links.map((l) => check(l.url))),
          readDecisions(true),
          readLaws(true),
          // Candidata: se um dia deixar de responder 403 à Vercel, dá para ler o STF como o STJ.
          check("https://www.stf.jus.br/arquivo/informativo/documento/informativo.htm"),
        ]);
        const byArea: Record<string, number> = {};
        for (const i of radar.items) for (const a of i.areas) byArea[a] = (byArea[a] ?? 0) + 1;
        return Response.json({
          sources: radar.sources,
          total: radar.items.length,
          byArea,
          links: linkStatus,
          decisions: {
            total: decisions.items.length,
            editions: decisions.editions,
            complete: decisions.complete,
          },
          laws: { total: laws.items.length, missing: laws.missing },
          stf,
        });
      },
    },
  },
});
