import { createFileRoute } from "@tanstack/react-router";
import { readDecisions } from "@/lib/decisions.server";

/**
 * GET /api/public/decisoes — decisões recentes do STJ por área, lidas do Informativo de
 * Jurisprudência. O informativo é semanal: a CDN guarda por 1 h e atualiza por trás.
 */
export const Route = createFileRoute("/api/public/decisoes")({
  server: {
    handlers: {
      GET: async () => {
        const result = await readDecisions();
        const cacheControl = result.complete
          ? "public, max-age=0, s-maxage=3600, stale-while-revalidate=604800"
          : `public, max-age=0, s-maxage=${result.items.length ? 300 : 60}`;
        return Response.json(result, { headers: { "Cache-Control": cacheControl } });
      },
    },
  },
});
