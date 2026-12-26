import { createFileRoute } from "@tanstack/react-router";
import { handleCreateComment, handleListComments } from "@/lib/comments.server";

/** Comentários do blog: lista os aprovados (GET) e recebe novos (POST). Regras em src/lib/comments.server.ts. */
export const Route = createFileRoute("/api/comentarios")({
  server: {
    handlers: {
      GET: ({ request }) => handleListComments(request),
      POST: ({ request }) => handleCreateComment(request),
    },
  },
});
