import { createFileRoute } from "@tanstack/react-router";
import { readLaws } from "@/lib/laws.server";

/**
 * GET /api/public/leis — leis, decretos e medidas provisórias dos últimos 12 meses por área,
 * lidos dos quadros oficiais do Planalto. A CDN guarda por 1 h e atualiza por trás.
 */
export const Route = createFileRoute("/api/public/leis")({
  server: {
    handlers: {
      GET: async () => {
        const result = await readLaws();
        const cacheControl = result.missing.length
          ? `public, max-age=0, s-maxage=${result.items.length ? 300 : 60}`
          : "public, max-age=0, s-maxage=3600, stale-while-revalidate=604800";
        return Response.json(result, { headers: { "Cache-Control": cacheControl } });
      },
    },
  },
});
