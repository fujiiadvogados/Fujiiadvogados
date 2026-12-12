import { createFileRoute } from "@tanstack/react-router";

import { handleContactRequest } from "@/lib/contact-mail.server";

/** Envio do formulário de contato no servidor (Vercel). Na Hostinger, vale o contato.php. */
export const Route = createFileRoute("/api/contato")({
  server: {
    handlers: {
      POST: ({ request }) => handleContactRequest(request),
    },
  },
});
