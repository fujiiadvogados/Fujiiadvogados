import { createFileRoute, Link } from "@tanstack/react-router";
import { useCallback, useEffect, useState } from "react";

import { Page } from "@/components/blog-shell";
import { Button } from "@/components/ui/button";
import { kindLabel, type ModerationAction, type ModerationComment } from "@/lib/comments";

export const Route = createFileRoute("/blog/moderar")({
  head: () => ({
    meta: [
      { title: "Moderar comentário | Fujii" },
      { name: "robots", content: "noindex, nofollow" },
    ],
  }),
  component: ModeratePage,
});

type State =
  | { step: "loading" }
  | { step: "error"; message: string }
  | { step: "deleted" }
  | { step: "ready"; comment: ModerationComment };

const INVALID = "Link inválido ou comentário já excluído.";
const NETWORK_ERROR = "Não foi possível falar com o servidor. Tente novamente.";

/** O link do e-mail é /blog/moderar#<id>.<código>; o trecho depois do # não vai ao servidor na abertura. */
async function callModeration(action: ModerationAction): Promise<State> {
  const [id, token] = window.location.hash.slice(1).split(".");
  if (!id || !token) return { step: "error", message: INVALID };
  try {
    const res = await fetch("/api/comentarios-moderar", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id, token, action }),
    });
    const body = (await res.json()) as {
      ok: boolean;
      message?: string;
      comment?: ModerationComment | null;
    };
    if (!body.ok) return { step: "error", message: body.message ?? NETWORK_ERROR };
    return body.comment ? { step: "ready", comment: body.comment } : { step: "deleted" };
  } catch {
    return { step: "error", message: NETWORK_ERROR };
  }
}

function ModeratePage() {
  const [state, setState] = useState<State>({ step: "loading" });
  const [busy, setBusy] = useState(false);
  const [confirming, setConfirming] = useState(false);
  const [notice, setNotice] = useState("");

  const load = useCallback(async () => {
    setNotice("");
    setConfirming(false);
    setState({ step: "loading" });
    setState(await callModeration("ver"));
  }, []);

  useEffect(() => {
    void load();
    // Outro link de moderação aberto na mesma aba só troca o trecho depois do #.
    const onHashChange = () => void load();
    window.addEventListener("hashchange", onHashChange);
    return () => window.removeEventListener("hashchange", onHashChange);
  }, [load]);

  async function run(action: ModerationAction) {
    setBusy(true);
    setNotice("");
    const next = await callModeration(action);
    setBusy(false);
    setConfirming(false);
    // Falha numa ação mantém o comentário na tela.
    if (next.step === "error") return setNotice(next.message);
    setState(next);
    if (action === "publicar") setNotice("Publicado. Aparece no artigo em até 1 minuto.");
    if (action === "retirar") setNotice("Retirado. Some do artigo em até 1 minuto.");
  }

  return (
    <Page>
      <section className="mx-auto max-w-2xl px-5 pt-14">
        <p className="eyebrow">Área do escritório</p>
        <h1 className="mt-4 text-4xl text-ink">Moderar comentário</h1>

        {state.step === "loading" && (
          <div role="status" className="mt-8">
            <span className="sr-only">Carregando o comentário…</span>
            <div className="h-48 rounded-2xl bg-secondary motion-safe:animate-pulse" />
          </div>
        )}

        {state.step === "error" && (
          <div className="mt-8">
            <p role="alert">{state.message}</p>
            <Button variant="outline" className="mt-4 min-h-11" onClick={() => void load()}>
              Tentar novamente
            </Button>
          </div>
        )}

        {state.step === "deleted" && (
          <p role="status" className="mt-8">
            Comentário excluído em definitivo.
          </p>
        )}

        {state.step === "ready" && (
          <>
            <div className="mt-8 rounded-2xl border border-border bg-card p-6 shadow-sm">
              <p className="text-sm font-semibold text-gold-deep">
                {state.comment.status === "published" ? "No ar" : "Aguardando sua decisão"}
              </p>
              <dl className="mt-4 space-y-2 text-sm [overflow-wrap:anywhere]">
                <Item label="Artigo">
                  <Link
                    to="/blog/artigo/$slug"
                    params={{ slug: state.comment.articleSlug }}
                    className="underline"
                  >
                    {state.comment.articleTitle}
                  </Link>
                </Item>
                <Item label="Tipo">{kindLabel(state.comment.kind)}</Item>
                <Item label="Nome">{state.comment.name}</Item>
                <Item label="E-mail (não aparece no site)">{state.comment.email}</Item>
              </dl>
              <p className="mt-5 border-t border-border pt-5 leading-relaxed whitespace-pre-line [overflow-wrap:anywhere]">
                {state.comment.message}
              </p>
            </div>

            <div className="mt-6 flex flex-wrap gap-3">
              {state.comment.status === "published" ? (
                <Button className="min-h-11" disabled={busy} onClick={() => void run("retirar")}>
                  Retirar do site
                </Button>
              ) : (
                <Button className="min-h-11" disabled={busy} onClick={() => void run("publicar")}>
                  Publicar no site
                </Button>
              )}
              {confirming ? (
                <>
                  <Button
                    variant="destructive"
                    className="min-h-11"
                    disabled={busy}
                    onClick={() => void run("excluir")}
                  >
                    Confirmar exclusão definitiva
                  </Button>
                  <Button
                    variant="outline"
                    className="min-h-11"
                    disabled={busy}
                    onClick={() => setConfirming(false)}
                  >
                    Cancelar
                  </Button>
                </>
              ) : (
                <Button
                  variant="outline"
                  className="min-h-11"
                  disabled={busy}
                  onClick={() => setConfirming(true)}
                >
                  Excluir
                </Button>
              )}
            </div>
          </>
        )}

        <p role="status" className="mt-5 text-sm">
          {notice}
        </p>
      </section>
    </Page>
  );
}

function Item({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div>
      <dt className="text-muted-foreground">{label}</dt>
      <dd className="text-foreground">{children}</dd>
    </div>
  );
}
