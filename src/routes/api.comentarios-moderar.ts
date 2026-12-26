import { createFileRoute } from "@tanstack/react-router";
import { handleModerateComment } from "@/lib/comments.server";

/** Publicar, retirar ou excluir um comentário com o código recebido por e-mail. */
export const Route = createFileRoute("/api/comentarios-moderar")({
  server: { handlers: { POST: ({ request }) => handleModerateComment(request) } },
});
