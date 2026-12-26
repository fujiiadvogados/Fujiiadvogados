import { createFileRoute } from "@tanstack/react-router";
import { readRadar } from "@/lib/radar.server";

/**
 * GET /api/public/radar — atualizações oficiais (tribunais, Congresso, governo)
 * classificadas por área. A CDN da Vercel guarda a resposta por 25 min e,
 * depois disso, entrega a guardada enquanto lê as fontes de novo por trás. Com os 4 min de cache da
 * instância, a leitura nunca nasce com mais de 30 min.
 */
export const Route = createFileRoute("/api/public/radar")({
  server: {
    handlers: {
      GET: async () => {
        const radar = await readRadar();
        return Response.json(radar, {
          headers: {
            "Cache-Control": radar.items.length
              ? "public, max-age=0, s-maxage=1500, stale-while-revalidate=86400"
              : "public, max-age=0, s-maxage=60",
          },
        });
      },
    },
  },
});
