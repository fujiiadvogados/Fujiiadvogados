import { createFileRoute } from "@tanstack/react-router";
import { readRadar } from "@/lib/radar.server";

/**
 * GET /api/public/radar — atualizações oficiais (tribunais, Congresso, governo)
 * classificadas por área. A CDN da Vercel guarda a resposta por 30 min.
 */
export const Route = createFileRoute("/api/public/radar")({
  server: {
    handlers: {
      GET: async () => {
        const radar = await readRadar();
        return Response.json(radar, {
          headers: {
            "Cache-Control": radar.items.length
              ? "public, s-maxage=1800, stale-while-revalidate=86400"
              : "public, s-maxage=60",
          },
        });
      },
    },
  },
});
