import { createFileRoute } from "@tanstack/react-router";
import { handleContact } from "@/lib/contact.server";

/**
 * Formulário de contato (POST /api/contato). Substitui o public/api/contato.php,
 * que a Vercel não executa. Regras e envio em src/lib/contact.server.ts.
 */
export const Route = createFileRoute("/api/contato")({
  server: { handlers: { POST: ({ request }) => handleContact(request) } },
});
