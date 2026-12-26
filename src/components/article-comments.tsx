import { useEffect, useRef, useState, type FormEvent } from "react";
import { useQuery } from "@tanstack/react-query";
import { CheckCircle2, Loader2, Send } from "lucide-react";

import {
  COMMENT_KINDS,
  COMMENT_LIMITS,
  kindLabel,
  validateComment,
  type CommentErrors,
  type CommentField,
  type CommentValues,
  type PublicComment,
} from "@/lib/comments";
import { newRequestId } from "@/lib/contact";
import { EMAIL } from "@/lib/site";

type CommentsResponse = { enabled: boolean; comments: PublicComment[] };

const EMPTY: CommentValues = {
  name: "",
  email: "",
  kind: "comentario",
  message: "",
  consent: false,
};
const FIELD_ORDER: CommentField[] = ["name", "email", "message", "consent"];
const NETWORK_ERROR = "Não foi possível enviar agora. Seu texto foi mantido: tente novamente.";

const formatCommentDate = (iso: string) =>
  new Date(iso).toLocaleDateString("pt-BR", {
    timeZone: "America/Cuiaba",
    day: "2-digit",
    month: "long",
    year: "numeric",
  });

/** Comentários aprovados e formulário, no fim do artigo. Some enquanto o recurso estiver desligado. */
export function ArticleComments({ slug }: { slug: string }) {
  const { data, isError, refetch, isFetching } = useQuery({
    queryKey: ["article-comments", slug],
    queryFn: async (): Promise<CommentsResponse> => {
      const res = await fetch(`/api/comentarios?artigo=${encodeURIComponent(slug)}`);
      if (!res.ok) throw new Error("comentários indisponíveis");
      return res.json();
    },
    staleTime: 60 * 1000,
    retry: 1,
  });

  if (!isError && !data?.enabled) return null;
  const comments = data?.comments ?? [];

  return (
    <section className="mt-16" aria-labelledby="comentarios">
      <div className="gold-rule" />
      <h2 id="comentarios" className="mt-10 text-3xl text-ink">
        Comentários{comments.length > 0 && ` (${comments.length})`}
      </h2>

      {isError ? (
        <div role="alert" className="mt-4 text-sm text-muted-foreground">
          <p>Não foi possível carregar os comentários.</p>
          <button
            type="button"
            onClick={() => void refetch()}
            disabled={isFetching}
            className="mt-2 inline-flex min-h-11 items-center text-gold-deep underline underline-offset-4"
          >
            Tentar novamente
          </button>
        </div>
      ) : (
        <>
          {comments.length === 0 ? (
            <p className="mt-4 text-muted-foreground">
              Ainda não há comentários neste artigo. Seja a primeira pessoa a comentar.
            </p>
          ) : (
            <ul className="mt-6 space-y-4">
              {comments.map((c) => (
                <li key={c.id} className="rounded-2xl border border-border bg-card p-5 shadow-sm">
                  <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
                    <span className="font-semibold break-words text-ink [overflow-wrap:anywhere]">
                      {c.name}
                    </span>
                    <span className="rounded-full bg-secondary px-3 py-0.5 text-xs text-secondary-foreground">
                      {kindLabel(c.kind)}
                    </span>
                    <time dateTime={c.createdAt} className="text-xs text-muted-foreground">
                      {formatCommentDate(c.createdAt)}
                    </time>
                  </div>
                  <p className="mt-3 leading-relaxed whitespace-pre-line text-foreground [overflow-wrap:anywhere]">
                    {c.message}
                  </p>
                </li>
              ))}
            </ul>
          )}
          <CommentForm slug={slug} />
        </>
      )}
    </section>
  );
}

const inputClass = (error?: string) =>
  `mt-2 w-full rounded-xl border bg-card px-4 py-3 text-base text-foreground outline-none transition-colors focus:border-gold focus:ring-2 focus:ring-gold/25 ${
    error ? "border-destructive" : "border-input"
  }`;

function CommentForm({ slug }: { slug: string }) {
  const [values, setValues] = useState(EMPTY);
  const [errors, setErrors] = useState<CommentErrors>({});
  const [status, setStatus] = useState<"idle" | "sending" | "sent">("idle");
  const [feedback, setFeedback] = useState("");
  const formRef = useRef<HTMLFormElement>(null);
  const sentRef = useRef<HTMLDivElement>(null);
  const requestIdRef = useRef("");
  const startedAtRef = useRef(0);

  useEffect(() => {
    requestIdRef.current = newRequestId();
    startedAtRef.current = Date.now();
  }, []);

  useEffect(() => {
    if (status === "sent") sentRef.current?.focus();
  }, [status]);

  function set<K extends keyof CommentValues>(key: K, value: CommentValues[K]) {
    setValues((prev) => ({ ...prev, [key]: value }));
    setErrors((prev) => ({ ...prev, [key]: undefined }));
  }

  function showErrors(next: CommentErrors) {
    setErrors(next);
    const first = FIELD_ORDER.find((f) => next[f]);
    if (first) formRef.current?.querySelector<HTMLElement>(`[name="${first}"]`)?.focus();
  }

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (status === "sending") return;
    setFeedback("");
    const invalid = validateComment(values);
    if (Object.keys(invalid).length > 0) return showErrors(invalid);

    const website = new FormData(event.currentTarget).get("website");
    setStatus("sending");
    try {
      const res = await fetch("/api/comentarios", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...values,
          article: slug,
          website: typeof website === "string" ? website : "",
          elapsed_ms: Date.now() - startedAtRef.current,
          request_id: requestIdRef.current,
        }),
      });
      const body = (await res.json()) as {
        ok: boolean;
        message?: string;
        fields?: CommentErrors;
      };
      if (res.ok && body.ok) {
        setValues(EMPTY);
        setErrors({});
        requestIdRef.current = newRequestId();
        startedAtRef.current = Date.now();
        setStatus("sent");
        return;
      }
      setStatus("idle");
      if (body.fields) showErrors(body.fields);
      else setFeedback(body.message ?? NETWORK_ERROR);
    } catch {
      setStatus("idle");
      setFeedback(NETWORK_ERROR);
    }
  }

  if (status === "sent") {
    return (
      <div
        ref={sentRef}
        tabIndex={-1}
        role="status"
        className="mt-10 rounded-2xl border border-gold/50 bg-secondary/60 p-6 outline-none"
      >
        <CheckCircle2 className="h-6 w-6 text-gold-deep" aria-hidden="true" />
        <p className="mt-3 font-display text-2xl text-ink">Comentário recebido</p>
        <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
          Obrigado por participar. O comentário será lido pelo escritório antes de aparecer aqui.
        </p>
        <button
          type="button"
          onClick={() => setStatus("idle")}
          className="mt-4 inline-flex min-h-11 items-center rounded-full border border-gold/60 px-5 text-sm text-ink transition-colors hover:bg-card"
        >
          Escrever outro comentário
        </button>
      </div>
    );
  }

  const sending = status === "sending";
  const a11y = (field: CommentField) =>
    errors[field] ? { "aria-invalid": true, "aria-describedby": `comentario-${field}-erro` } : {};

  return (
    <form
      ref={formRef}
      onSubmit={onSubmit}
      noValidate
      aria-labelledby="comentar"
      aria-busy={sending}
      className="relative mt-10 rounded-2xl border border-border bg-secondary/50 p-5 sm:p-7"
    >
      <h3 id="comentar" className="text-2xl text-ink">
        Deixe seu comentário
      </h3>
      <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
        Comentários, críticas e elogios são bem-vindos. Todos passam por leitura do escritório antes
        de aparecer. Não conte detalhes do seu caso aqui: o espaço é público e não substitui uma
        consulta.
      </p>

      <fieldset className="mt-6">
        <legend className="text-sm font-medium text-ink">O que você quer enviar?</legend>
        <div className="mt-2 flex flex-wrap gap-2">
          {COMMENT_KINDS.map((k) => (
            <label
              key={k.value}
              className="inline-flex min-h-11 cursor-pointer items-center gap-2 rounded-full border border-border bg-card px-4 text-sm transition-colors has-checked:border-gold has-focus-visible:ring-2 has-focus-visible:ring-gold/40"
            >
              <input
                type="radio"
                name="kind"
                value={k.value}
                checked={values.kind === k.value}
                onChange={() => set("kind", k.value)}
                className="accent-gold-deep"
              />
              {k.label}
            </label>
          ))}
        </div>
      </fieldset>

      <div className="mt-5 grid gap-5 sm:grid-cols-2">
        <div>
          <label htmlFor="comentario-name" className="text-sm font-medium text-ink">
            Nome (aparece no site) *
          </label>
          <input
            id="comentario-name"
            name="name"
            required
            autoComplete="name"
            maxLength={COMMENT_LIMITS.name}
            value={values.name}
            onChange={(e) => set("name", e.target.value)}
            className={inputClass(errors.name)}
            {...a11y("name")}
          />
          <FieldError field="name" error={errors.name} />
        </div>
        <div>
          <label htmlFor="comentario-email" className="text-sm font-medium text-ink">
            E-mail (não aparece) *
          </label>
          <input
            id="comentario-email"
            name="email"
            type="email"
            required
            autoComplete="email"
            maxLength={COMMENT_LIMITS.email}
            value={values.email}
            onChange={(e) => set("email", e.target.value)}
            className={inputClass(errors.email)}
            {...a11y("email")}
          />
          <FieldError field="email" error={errors.email} />
        </div>
      </div>

      <div className="mt-5">
        <label htmlFor="comentario-message" className="text-sm font-medium text-ink">
          Seu texto *
        </label>
        <textarea
          id="comentario-message"
          name="message"
          required
          rows={5}
          maxLength={COMMENT_LIMITS.message}
          value={values.message}
          onChange={(e) => set("message", e.target.value)}
          className={`${inputClass(errors.message)} resize-y`}
          {...a11y("message")}
        />
        <FieldError field="message" error={errors.message} />
      </div>

      {/* Armadilha para robôs: fora da tela e fora da ordem de tabulação */}
      <div aria-hidden="true" className="absolute -left-[9999px] h-px w-px overflow-hidden">
        <label htmlFor="comentario-website">Não preencha este campo</label>
        <input id="comentario-website" name="website" tabIndex={-1} autoComplete="off" />
      </div>

      <label className="mt-5 flex items-start gap-3 text-sm leading-relaxed text-foreground">
        <input
          type="checkbox"
          name="consent"
          required
          checked={values.consent}
          onChange={(e) => set("consent", e.target.checked)}
          className="mt-1 size-4 shrink-0 accent-gold-deep"
          {...a11y("consent")}
        />
        <span>
          Concordo com a publicação do meu nome e do meu texto nesta página. O e-mail fica só com o
          escritório. Posso pedir a retirada a qualquer momento por {EMAIL} (LGPD).
        </span>
      </label>
      <FieldError field="consent" error={errors.consent} />

      {feedback && (
        <p role="alert" className="mt-5 text-sm font-medium text-destructive">
          {feedback}
        </p>
      )}

      <button
        type="submit"
        disabled={sending}
        className="mt-6 inline-flex min-h-12 items-center justify-center gap-2 rounded-full bg-primary px-7 text-sm text-primary-foreground transition-colors hover:bg-primary/90 disabled:cursor-wait disabled:opacity-70"
      >
        {sending ? (
          <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
        ) : (
          <Send className="h-4 w-4" aria-hidden="true" />
        )}
        {sending ? "Enviando…" : "Enviar comentário"}
      </button>
    </form>
  );
}

function FieldError({ field, error }: { field: CommentField; error: string | undefined }) {
  if (!error) return null;
  return (
    <p id={`comentario-${field}-erro`} className="mt-1.5 text-sm text-destructive">
      {error}
    </p>
  );
}
