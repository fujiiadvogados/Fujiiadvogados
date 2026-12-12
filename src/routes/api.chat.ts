import { createFileRoute } from "@tanstack/react-router";
import { handleChat } from "@/lib/chat-ai.server";

/** Respostas automáticas do chat do site com IA (POST /api/chat). Regras em src/lib/chat-ai.server.ts. */
export const Route = createFileRoute("/api/chat")({
  server: { handlers: { POST: ({ request }) => handleChat(request) } },
});
