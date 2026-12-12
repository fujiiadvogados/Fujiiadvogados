import { useCallback, useEffect, useId, useRef, useState, type FormEvent } from "react";
import { Link, useRouterState } from "@tanstack/react-router";
import { Mail, MessageCircle, Send, X } from "lucide-react";

import { AREAS, type Area } from "@/lib/areas";
import {
  MAX_NAME,
  OPEN_CHAT_EVENT,
  MAX_SUMMARY,
  OTHER_SUBJECT,
  REPLIES,
  areaReply,
  classify,
  scheduleEmailLink,
  scheduleWhatsappLink,
  type ScheduleRequest,
} from "@/lib/chat-assistant";
import { EXTERNAL_LINK, OFFICE_HOURS, WHATSAPP_LINK } from "@/lib/site";
import {
  WebchatError,
  createWebchatClient,
  loadToken,
  saveToken,
  type LiveMessage,
} from "@/lib/webchat-client";
import { WhatsappIcon } from "@/components/brand-icons";

type Action =
  | { kind: "menu" }
  | { kind: "areas" }
  | { kind: "area"; area: Area }
  | { kind: "schedule"; subject?: string | undefined }
  | { kind: "address" }
  | { kind: "contact" }
  | { kind: "live" };

type Message =
  | { id: number; from: "user"; text: string }
  | {
      id: number;
      from: "bot";
      text: string;
      area?: Area;
      handoff?: ScheduleRequest;
      whatsapp?: boolean;
      /** Resposta da equipe pela central de atendimento (CRM). */
      team?: boolean;
    };

type Step =
  | { kind: "idle" }
  | { kind: "name"; subject?: string | undefined }
  | { kind: "subject"; name: string }
  | { kind: "summary"; name: string; subject: string }
  // Conversa com a equipe pela central (CRM): consentimento, nome opcional e conversa.
  | { kind: "live-consent" }
  | { kind: "live-name" }
  | { kind: "live"; name?: string | undefined };

const LIVE_LABEL = "Conversar com a equipe aqui";
const LIVE = {
  consent:
    "Você vai conversar com a equipe do escritório por aqui. Para isso, sua mensagem e o nome que você informar ficam registrados no nosso sistema de atendimento, usados só para responder você (LGPD). Não envie documentos nem dados sensíveis. Você concorda?",
  askName: "Como você gostaria de ser chamado(a)? (opcional)",
  ready: "Pode escrever sua mensagem. A equipe responde por aqui mesmo.",
  received: `Mensagem recebida! A equipe responde por aqui em horário de atendimento (${OFFICE_HOURS.replace(/\.$/, "")}). Pode fechar o chat: a conversa fica salva neste navegador.`,
  resumed: "Retomando sua conversa com a equipe.",
  failed:
    "Não consegui enviar sua mensagem para a equipe agora. Tente de novo em instantes ou fale pelo WhatsApp.",
};
const POLL_OPEN_MS = 5000;
const POLL_CLOSED_MS = 30000;

const MENU: { label: string; action: Action }[] = [
  { label: "Agendar atendimento", action: { kind: "schedule" } },
  { label: "Áreas de atuação", action: { kind: "areas" } },
  { label: "Endereço e horário", action: { kind: "address" } },
  { label: "Telefone e e-mail", action: { kind: "contact" } },
];

const chipClass =
  "inline-flex min-h-10 items-center rounded-full border border-primary/20 bg-card px-3.5 py-1.5 text-left text-sm text-primary transition-colors duration-200 hover:border-gold hover:bg-gold-soft focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold";

/**
 * Chat de atendimento: botão flutuante no canto inferior direito que abre um assistente
 * guiado. Substitui o botão flutuante do WhatsApp (o WhatsApp continua acessível dentro
 * do chat, no cabeçalho e no rodapé). Funciona sem servidor, inclusive na hospedagem estática.
 */
export function ChatAssistant() {
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState<Message[]>([]);
  const [step, setStep] = useState<Step>({ kind: "idle" });
  const [input, setInput] = useState("");
  const nextId = useRef(1);
  const launcherRef = useRef<HTMLButtonElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const logRef = useRef<HTMLDivElement>(null);
  const client = useRef(createWebchatClient()).current;
  // null = ainda não perguntou ao CRM; false = desligado ou fora do ar (o chat segue só com o assistente).
  const [liveEnabled, setLiveEnabled] = useState<boolean | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [unread, setUnread] = useState(false);
  const [sending, setSending] = useState(false);
  const lastSeq = useRef(0);
  const titleId = useId();
  const inputId = useId();

  const bot = useCallback(
    (text: string, extra: Partial<Extract<Message, { from: "bot" }>> = {}) => {
      setMessages((m) => [...m, { id: nextId.current++, from: "bot", text, ...extra }]);
    },
    [],
  );
  const user = useCallback((text: string) => {
    setMessages((m) => [...m, { id: nextId.current++, from: "user", text }]);
  }, []);

  // Na página de uma área, o chat já sugere aquele assunto.
  const currentArea = AREAS.find((a) => pathname.replace(/\/+$/, "") === `/areas/${a.slug}`);

  const start = useCallback(() => {
    setMessages([]);
    setStep({ kind: "idle" });
    bot(REPLIES.welcome);
    if (loadToken()) return; // a conversa com a equipe é retomada quando o CRM confirmar que está ligado
    if (currentArea)
      bot(`Vi que você está lendo sobre ${currentArea.title}. Posso ajudar com isso?`, {
        area: currentArea,
      });
  }, [bot, currentArea]);

  const started = useRef(false);
  const openPanel = useCallback(() => {
    setOpen(true);
    if (!started.current) {
      started.current = true;
      start();
    }
  }, [start]);

  const closePanel = useCallback(() => {
    setOpen(false);
    launcherRef.current?.focus();
  }, []);

  // Abre por evento global ou pelo endereço #chat.
  useEffect(() => {
    const onOpen = () => openPanel();
    window.addEventListener(OPEN_CHAT_EVENT, onOpen);
    if (window.location.hash === "#chat") openPanel();
    return () => window.removeEventListener(OPEN_CHAT_EVENT, onOpen);
  }, [openPanel]);

  useEffect(() => {
    if (open) inputRef.current?.focus();
  }, [open]);

  // Pergunta ao CRM se a conversa com a equipe está ligada (uma vez, quando o chat abre ou há conversa salva).
  useEffect(() => {
    if (liveEnabled !== null) return;
    const saved = loadToken();
    if (!open && !saved) return;
    let cancelled = false;
    void client.isEnabled().then((enabled) => {
      if (cancelled) return;
      setLiveEnabled(enabled);
      if (enabled && saved) setToken(saved);
    });
    return () => {
      cancelled = true;
    };
  }, [open, liveEnabled, client]);

  const appendLive = useCallback(
    (items: LiveMessage[], { includeVisitor }: { includeVisitor: boolean }) => {
      let gotReply = false;
      for (const m of items) {
        lastSeq.current = Math.max(lastSeq.current, m.seq);
        if (m.from === "visitor") {
          if (includeVisitor) user(m.text);
        } else {
          gotReply = true;
          bot(m.text, { team: true });
        }
      }
      return gotReply;
    },
    [bot, user],
  );

  // Conversa salva: ao abrir, carrega o histórico e volta para o modo de conversa com a equipe.
  const resumed = useRef(false);
  useEffect(() => {
    if (!open || !token || resumed.current) return;
    resumed.current = true;
    lastSeq.current = 0;
    void client
      .list(token, 0)
      .then((r) => {
        bot(LIVE.resumed);
        appendLive(r.messages, { includeVisitor: true });
        setStep({ kind: "live" });
        setUnread(false);
      })
      .catch((err: unknown) => {
        if (err instanceof WebchatError && err.status === 401) {
          saveToken(null);
          setToken(null);
        }
      });
  }, [open, token, client, bot, appendLive]);

  // Busca respostas da equipe: a cada 5 s com o chat aberto, a cada 30 s fechado (com aviso no botão).
  useEffect(() => {
    if (!token || !resumed.current) return;
    const timer = window.setInterval(
      () => {
        void client
          .list(token, lastSeq.current)
          .then((r) => {
            const got = appendLive(r.messages, { includeVisitor: false });
            if (got && !open) setUnread(true);
          })
          .catch(() => {
            /* tenta de novo no próximo ciclo */
          });
      },
      open ? POLL_OPEN_MS : POLL_CLOSED_MS,
    );
    return () => window.clearInterval(timer);
  }, [token, open, client, appendLive]);

  useEffect(() => {
    if (open) setUnread(false);
  }, [open]);

  useEffect(() => {
    const log = logRef.current;
    if (log) log.scrollTop = log.scrollHeight;
  }, [messages, step]);

  const run = (action: Action) => {
    switch (action.kind) {
      case "menu":
        setStep({ kind: "idle" });
        bot("Em que mais posso ajudar?");
        break;
      case "areas":
        setStep({ kind: "idle" });
        bot(REPLIES.areas);
        break;
      case "area":
        setStep({ kind: "idle" });
        bot(areaReply(action.area), { area: action.area });
        break;
      case "address":
        setStep({ kind: "idle" });
        bot(REPLIES.address);
        break;
      case "contact":
        setStep({ kind: "idle" });
        bot(REPLIES.contact, { whatsapp: true });
        break;
      case "schedule":
        setStep({ kind: "name", subject: action.subject });
        bot(REPLIES.askName);
        break;
      case "live":
        if (token) {
          setStep({ kind: "live" });
          bot(LIVE.ready);
        } else {
          setStep({ kind: "live-consent" });
          bot(LIVE.consent);
        }
        break;
    }
  };

  const acceptConsent = () => {
    user("Concordo");
    setStep({ kind: "live-name" });
    bot(LIVE.askName);
  };

  const skipLiveName = () => {
    user("Prefiro não dizer");
    setStep({ kind: "live" });
    bot(LIVE.ready);
  };

  const sendLive = async (text: string, name?: string) => {
    setSending(true);
    try {
      const r = await client.send(
        token ? { text, token } : { text, consent: true, ...(name ? { name } : {}) },
      );
      for (const m of r.messages) lastSeq.current = Math.max(lastSeq.current, m.seq);
      if (r.token) {
        saveToken(r.token);
        resumed.current = true;
        setToken(r.token);
        bot(LIVE.received);
      }
    } catch (err) {
      const msg = err instanceof WebchatError && err.status === 429 ? err.message : LIVE.failed;
      if (err instanceof WebchatError && err.status === 401) {
        saveToken(null);
        setToken(null);
      }
      bot(msg, { whatsapp: true });
    } finally {
      setSending(false);
    }
  };

  const choose = (label: string, action: Action) => {
    user(label);
    run(action);
  };

  const finish = (req: ScheduleRequest) => {
    setStep({ kind: "idle" });
    bot(REPLIES.ready, { handoff: req });
  };

  const chooseSubject = (subject: string) => {
    if (step.kind !== "subject") return;
    user(subject);
    setStep({ kind: "summary", name: step.name, subject });
    bot(REPLIES.askSummary);
  };

  const skipSummary = () => {
    if (step.kind !== "summary") return;
    user("Pular");
    finish({ name: step.name, subject: step.subject });
  };

  const onSubmit = (e: FormEvent) => {
    e.preventDefault();
    const text = input.trim();
    if (!text) return;
    setInput("");
    user(text);

    if (step.kind === "live-name") {
      setStep({ kind: "live", name: text.slice(0, MAX_NAME) });
      bot(LIVE.ready);
      return;
    }
    if (step.kind === "live") {
      void sendLive(text.slice(0, 2000), step.name);
      return;
    }
    if (step.kind === "live-consent") {
      bot("Para conversar com a equipe por aqui, toque em “Concordo”. Ou volte ao menu.");
      return;
    }

    if (step.kind === "name") {
      const name = text.slice(0, MAX_NAME);
      if (step.subject) {
        setStep({ kind: "summary", name, subject: step.subject });
        bot(REPLIES.askSummary);
      } else {
        setStep({ kind: "subject", name });
        bot(REPLIES.askArea);
      }
      return;
    }
    if (step.kind === "subject") {
      setStep({ kind: "summary", name: step.name, subject: text.slice(0, 120) });
      bot(REPLIES.askSummary);
      return;
    }
    if (step.kind === "summary") {
      finish({ name: step.name, subject: step.subject, summary: text.slice(0, MAX_SUMMARY) });
      return;
    }

    const intent = classify(text);
    switch (intent.kind) {
      case "greeting":
        bot("Olá! Como posso ajudar?");
        break;
      case "schedule":
        run({ kind: "schedule" });
        break;
      case "address":
        run({ kind: "address" });
        break;
      case "contact":
        run({ kind: "contact" });
        break;
      case "areas":
        run({ kind: "areas" });
        break;
      case "area":
        run({ kind: "area", area: intent.area });
        break;
      case "fees":
        bot(REPLIES.fees);
        break;
      case "outcome":
        bot(REPLIES.outcome);
        break;
      case "thanks":
        bot(REPLIES.thanks);
        break;
      case "unknown":
        bot(REPLIES.unknown);
        break;
    }
  };

  const last = messages.at(-1);
  const menu = liveEnabled
    ? [{ label: LIVE_LABEL, action: { kind: "live" } as Action }, ...MENU]
    : MENU;
  const placeholder =
    step.kind === "live"
      ? "Mensagem para a equipe"
      : step.kind === "live-name"
        ? "Seu nome (opcional)"
        : step.kind === "name"
          ? "Seu nome"
          : step.kind === "subject"
            ? "Ou digite o assunto"
            : step.kind === "summary"
              ? "Resumo do assunto (opcional)"
              : "Escreva sua pergunta";

  return (
    <>
      <button
        ref={launcherRef}
        type="button"
        onClick={() => (open ? closePanel() : openPanel())}
        aria-expanded={open}
        aria-controls={open ? `${titleId}-panel` : undefined}
        aria-label={
          open
            ? "Fechar chat de atendimento"
            : unread
              ? "Abrir chat de atendimento: nova resposta da equipe"
              : "Abrir chat de atendimento"
        }
        className="fixed right-[max(1rem,env(safe-area-inset-right))] bottom-[max(1rem,env(safe-area-inset-bottom))] z-50 inline-flex h-14 w-14 items-center justify-center rounded-full bg-primary text-primary-foreground shadow-[var(--shadow-lift)] ring-2 ring-gold/70 transition-transform duration-200 hover:scale-105 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold motion-reduce:transition-none motion-reduce:hover:scale-100 max-sm:h-12 max-sm:w-12"
      >
        {open ? (
          <X className="h-6 w-6" aria-hidden />
        ) : (
          <MessageCircle className="h-6 w-6" aria-hidden />
        )}
        {unread && !open && (
          <span className="absolute top-0 right-0 h-3.5 w-3.5 rounded-full border-2 border-background bg-gold">
            <span className="sr-only">Nova resposta da equipe</span>
          </span>
        )}
      </button>

      {open && (
        <section
          id={`${titleId}-panel`}
          role="dialog"
          aria-labelledby={titleId}
          onKeyDown={(e) => {
            if (e.key === "Escape") closePanel();
          }}
          className="fixed right-[max(1rem,env(safe-area-inset-right))] bottom-[calc(max(1rem,env(safe-area-inset-bottom))+4.25rem)] z-50 flex max-h-[min(36rem,calc(100dvh-7rem))] w-[min(24rem,calc(100vw-2rem))] flex-col overflow-hidden rounded-2xl border border-border bg-background text-foreground shadow-[var(--shadow-lift)] motion-safe:animate-in motion-safe:fade-in motion-safe:slide-in-from-bottom-2 max-sm:bottom-[calc(max(1rem,env(safe-area-inset-bottom))+3.75rem)]"
        >
          <header className="flex items-start justify-between gap-3 bg-primary px-4 py-3 text-primary-foreground">
            <div>
              <h2 id={titleId} className="font-display text-lg leading-tight">
                Atendimento Fujii
              </h2>
              <p className="text-xs text-primary-foreground/75">
                {step.kind === "live"
                  ? "Conversa com a equipe do escritório"
                  : "Assistente virtual · respostas informativas"}
              </p>
            </div>
            <button
              type="button"
              onClick={closePanel}
              aria-label="Fechar chat"
              className="-mr-1 inline-flex h-9 w-9 items-center justify-center rounded-full transition-colors hover:bg-primary-foreground/10 focus-visible:outline-2 focus-visible:outline-gold"
            >
              <X className="h-5 w-5" aria-hidden />
            </button>
          </header>

          <div
            ref={logRef}
            role="log"
            aria-live="polite"
            aria-label="Mensagens do chat"
            className="flex-1 space-y-3 overflow-y-auto px-4 py-4 text-sm leading-relaxed"
          >
            <p className="rounded-lg bg-muted px-3 py-2 text-xs text-muted-foreground">
              {REPLIES.disclaimer}
            </p>

            {messages.map((m) =>
              m.from === "user" ? (
                <p
                  key={m.id}
                  className="ml-auto w-fit max-w-[85%] rounded-2xl rounded-br-sm bg-primary px-3 py-2 text-primary-foreground"
                >
                  {m.text}
                </p>
              ) : (
                <div key={m.id} className="max-w-[90%] space-y-2">
                  {m.team && (
                    <p className="text-xs font-medium tracking-wide text-gold-ink">Equipe Fujii</p>
                  )}
                  <p
                    className={`w-fit rounded-2xl rounded-bl-sm border px-3 py-2 whitespace-pre-line text-card-foreground ${m.team ? "border-gold/50 bg-gold-soft/60" : "border-border bg-card"}`}
                  >
                    {m.text}
                  </p>
                  {m.area && (
                    <div className="flex flex-wrap gap-2">
                      <Link
                        to="/areas/$slug"
                        params={{ slug: m.area.slug }}
                        className={chipClass}
                        onClick={closePanel}
                      >
                        Ver página da área
                      </Link>
                      <button
                        type="button"
                        className={chipClass}
                        onClick={() =>
                          choose("Agendar sobre esse assunto", {
                            kind: "schedule",
                            subject: m.area!.title,
                          })
                        }
                      >
                        Agendar sobre esse assunto
                      </button>
                    </div>
                  )}
                  {m.whatsapp && (
                    <a href={WHATSAPP_LINK} {...EXTERNAL_LINK} className={chipClass}>
                      <WhatsappIcon className="mr-1.5 h-4 w-4 text-whatsapp-strong" />
                      Abrir WhatsApp
                    </a>
                  )}
                  {m.handoff && (
                    <div className="flex flex-col gap-2">
                      <a
                        href={scheduleWhatsappLink(m.handoff)}
                        {...EXTERNAL_LINK}
                        className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl bg-whatsapp-strong px-4 py-2 font-medium text-white transition-colors hover:bg-whatsapp-strong/90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold"
                      >
                        <WhatsappIcon className="h-5 w-5" />
                        Enviar pelo WhatsApp
                      </a>
                      <a
                        href={scheduleEmailLink(m.handoff)}
                        className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl border border-primary/25 px-4 py-2 font-medium text-primary transition-colors hover:bg-gold-soft focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold"
                      >
                        <Mail className="h-4 w-4" aria-hidden />
                        Enviar por e-mail
                      </a>
                    </div>
                  )}
                </div>
              ),
            )}

            {/* Opções rápidas da etapa atual */}
            {step.kind === "subject" && (
              <div className="flex flex-wrap gap-2" role="group" aria-label="Assuntos">
                {AREAS.map((a) => (
                  <button
                    key={a.slug}
                    type="button"
                    className={chipClass}
                    onClick={() => chooseSubject(a.title)}
                  >
                    {a.title}
                  </button>
                ))}
                <button
                  type="button"
                  className={chipClass}
                  onClick={() => chooseSubject(OTHER_SUBJECT)}
                >
                  {OTHER_SUBJECT}
                </button>
              </div>
            )}
            {step.kind === "live-consent" && (
              <div className="flex flex-wrap gap-2">
                <button type="button" className={chipClass} onClick={acceptConsent}>
                  Concordo
                </button>
                <button
                  type="button"
                  className={chipClass}
                  onClick={() => choose("Voltar ao menu", { kind: "menu" })}
                >
                  Voltar ao menu
                </button>
              </div>
            )}
            {step.kind === "live-name" && (
              <div className="flex flex-wrap gap-2">
                <button type="button" className={chipClass} onClick={skipLiveName}>
                  Prefiro não dizer
                </button>
              </div>
            )}
            {step.kind === "live" && last?.from === "bot" && (
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  className={chipClass}
                  onClick={() => choose("Voltar ao menu", { kind: "menu" })}
                >
                  Voltar ao menu
                </button>
              </div>
            )}
            {step.kind === "summary" && (
              <div className="flex flex-wrap gap-2">
                <button type="button" className={chipClass} onClick={skipSummary}>
                  Pular
                </button>
              </div>
            )}
            {step.kind === "idle" && last?.from === "bot" && last.text === REPLIES.areas && (
              <div className="flex flex-wrap gap-2" role="group" aria-label="Áreas de atuação">
                {AREAS.map((a) => (
                  <button
                    key={a.slug}
                    type="button"
                    className={chipClass}
                    onClick={() => choose(a.title, { kind: "area", area: a })}
                  >
                    {a.title}
                  </button>
                ))}
              </div>
            )}
            {step.kind === "idle" && last?.from === "bot" && last.text !== REPLIES.areas && (
              <div className="flex flex-wrap gap-2" role="group" aria-label="Opções">
                {menu.map((o) => (
                  <button
                    key={o.label}
                    type="button"
                    className={chipClass}
                    onClick={() => choose(o.label, o.action)}
                  >
                    {o.label}
                  </button>
                ))}
              </div>
            )}
          </div>

          <form
            onSubmit={onSubmit}
            className="flex items-center gap-2 border-t border-border bg-card px-3 py-3"
          >
            <label htmlFor={inputId} className="sr-only">
              {placeholder}
            </label>
            <input
              ref={inputRef}
              id={inputId}
              value={input}
              onChange={(e) => setInput(e.target.value)}
              maxLength={
                step.kind === "live"
                  ? 2000
                  : step.kind === "summary"
                    ? MAX_SUMMARY
                    : step.kind === "name" || step.kind === "live-name"
                      ? MAX_NAME
                      : 300
              }
              placeholder={placeholder}
              autoComplete={step.kind === "name" || step.kind === "live-name" ? "name" : "off"}
              className="min-h-11 flex-1 rounded-xl border border-input bg-background px-3 text-sm placeholder:text-muted-foreground focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-gold"
            />
            <button
              type="submit"
              aria-label="Enviar mensagem"
              disabled={!input.trim() || sending}
              className="inline-flex h-11 w-11 items-center justify-center rounded-xl bg-primary text-primary-foreground transition-opacity disabled:opacity-40 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold"
            >
              <Send className="h-4 w-4" aria-hidden />
            </button>
          </form>
        </section>
      )}
    </>
  );
}
