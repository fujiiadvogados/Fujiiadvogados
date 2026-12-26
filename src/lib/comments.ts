/** Comentários do blog: tipos, limites e validação usados no navegador e no servidor. */
export const COMMENT_LIMITS = { name: 80, email: 254, message: 2000 } as const;

export const COMMENT_KINDS = [
  { value: "comentario", label: "Comentário" },
  { value: "critica", label: "Crítica" },
  { value: "elogio", label: "Elogio" },
] as const;

export type CommentKind = (typeof COMMENT_KINDS)[number]["value"];

export const kindLabel = (kind: string) =>
  COMMENT_KINDS.find((k) => k.value === kind)?.label ?? COMMENT_KINDS[0].label;

export type CommentValues = {
  name: string;
  email: string;
  kind: CommentKind;
  message: string;
  consent: boolean;
};

export type CommentField = "name" | "email" | "message" | "consent";
export type CommentErrors = Partial<Record<CommentField, string>>;

/** O que o site mostra ao público (o e-mail nunca sai do servidor por aqui). */
export type PublicComment = {
  id: string;
  name: string;
  kind: CommentKind;
  message: string;
  createdAt: string;
};

export type CommentStatus = "pending" | "published";

export type ModerationComment = PublicComment & {
  email: string;
  status: CommentStatus;
  articleSlug: string;
  articleTitle: string;
};

export type ModerationAction = "ver" | "publicar" | "retirar" | "excluir";

const EMAIL_RE = /^[^\s@<>"]+@[^\s@<>"]+\.[^\s@<>"]{2,}$/;
const LINK_RE = /(https?:\/\/|www\.)/i;

export function validateComment(v: CommentValues): CommentErrors {
  const errors: CommentErrors = {};
  const name = v.name.trim();
  if (name.length < 2 || name.length > COMMENT_LIMITS.name) {
    errors.name = "Informe seu nome (2 a 80 caracteres).";
  } else if (LINK_RE.test(name)) {
    errors.name = "O nome não pode ter links.";
  }
  const email = v.email.trim();
  if (email.length > COMMENT_LIMITS.email || !EMAIL_RE.test(email)) {
    errors.email = "Informe um e-mail válido, por exemplo nome@provedor.com.br.";
  }
  const message = v.message.trim();
  if (message.length < 3 || message.length > COMMENT_LIMITS.message) {
    errors.message = "Escreva seu comentário (3 a 2.000 caracteres).";
  } else if (LINK_RE.test(message)) {
    errors.message = "Retire os links do texto para enviar.";
  }
  if (!v.consent) errors.consent = "É preciso concordar para enviar o comentário.";
  return errors;
}
