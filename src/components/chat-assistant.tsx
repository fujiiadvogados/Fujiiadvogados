import { useCallback, useEffect, useId, useRef, useState, type FormEvent } from "react";
import { ArrowRight, Mail, MapPin, MessageCircle, Send, X } from "lucide-react";

import { AREAS } from "@/lib/areas";
import {
  MAX_NAME,
  OPEN_CHAT_EVENT,
  MAX_SUMMARY,
  OTHER_SUBJECT,
  REPLIES,
  scheduleEmailLink,
  scheduleWhatsappLink,
  type ScheduleRequest,
} from "@/lib/chat-assistant";
import { AUTO_DISCLAIMER, autoReply } from "@/lib/chat-autoreply";
import {
  EXTERNAL_LINK,
  MAPS_DIRECTIONS_LINK,
  OFFICE_HOURS,
  PHONE_LABEL,
  WHATSAPP_LINK,
  whatsappLink,
} from "@/lib/site";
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
  | { kind: "attend" }
  | { kind: "schedule"; subject?: string | undefined }
  | { kind: "live" };

type Message =
  | { id: number; from: "user"; text: string }
  | {
      id: number;
      from: "bot";
      text: string;
      handoff?: ScheduleRequest;
      whatsapp?: boolean;
      /** Resposta da equipe pela central de atendimento (CRM). */
      team?: boolean;
      /** Link "Como chegar" no mapa. */
      map?: boolean;
      /** Área citada na pergunta: link para a página da área e atalho de agendamento. */
      area?: { slug: string; title: string };
      /** Pergunta sem resposta pronta: opções para enviá-la à equipe. */
      teamAsk?: string;
      /** Resposta gerada pela IA (identificada para o visitante). */
      ai?: boolean;
    };

type Step =
  | { kind: "idle" }
  | { kind: "name"; subject?: string | undefined }
  | { kind: "subject"; name: string }
  | { kind: "summary"; name: string; subject: string }
  // Conversa com a equipe pela central (CRM): consentimento, nome opcional e conversa.
  | { kind: "live-consent" }
  | { kind: "live-name" }
  | { kind: "live"; name?: string | undefined }
  // Pergunta livre: aviso de privacidade antes da primeira (a conversa fica registrada na central).
  | { kind: "ask-consent"; question: string };

/** Consentimento para perguntas livres (vale também quando o CRM está fora e só a IA responde). */
const CONSENT_KEY = "fujii-chat-consent";
const hasConsent = () => {
  try {
    return window.localStorage.getItem(CONSENT_KEY) === "1";
  } catch {
    return false;
  }
};
const saveConsent = () => {
  try {
    window.localStorage.setItem(CONSENT_KEY, "1");
  } catch {
    /* navegador sem armazenamento: pergunta de novo na próxima visita */
  }
};

const ASK = {
  consent:
    "Antes de responder: sua pergunta é respondida por um assistente de IA e fica registrada no sistema de atendimento do escritório, para que a equipe possa acompanhar e dar continuidade (LGPD). Não envie documentos nem dados sensíveis. Você concorda?",
  declined: `Tudo bem, nada foi registrado. Você pode falar com a equipe pelo WhatsApp ${PHONE_LABEL} ou escolher uma das opções abaixo.`,
};

const LIVE = {
  consent:
    "Você vai conversar com a equipe do escritório por aqui. Para isso, sua mensagem e o nome que você informar ficam registrados no nosso sistema de atendimento, usados só para responder você (LGPD). Não envie documentos nem dados sensíveis. Você concorda?",
  askName: "Como você gostaria de ser chamado(a)? (opcional)",
  ready: "Pode escrever sua mensagem. A equipe responde por aqui mesmo.",
  received: `Mensagem recebida! A equipe responde por aqui em horário de atendimento (${OFFICE_HOURS.replace(/\.$/, "")}). Pode fechar o chat: a conversa fica salva neste navegador.`,
  resumed: "Retomando sua conversa. A equipe também acompanha e pode responder por aqui.",
  // CRM desligado ou fora do ar: a conversa com a equipe segue pelo WhatsApp.
  unavailable: `No momento, a equipe conversa com você pelo WhatsApp ${PHONE_LABEL}.`,
  failed:
    "Não consegui enviar sua mensagem para a equipe agora. Tente de novo em instantes ou fale pelo WhatsApp.",
};
const POLL_OPEN_MS = 5000;
const POLL_CLOSED_MS = 30000;

const MENU: { label: string; action: Action }[] = [
  { label: "Atendimento", action: { kind: "attend" } },
  { label: "Agendamento", action: { kind: "schedule" } },
  { label: "Conversar com a equipe", action: { kind: "live" } },
];

const ATTEND = `Fale agora com a nossa equipe pelo WhatsApp ${PHONE_LABEL}. Atendemos ${OFFICE_HOURS.charAt(0).toLowerCase()}${OFFICE_HOURS.slice(1)}`;

/** Botões flutuantes (WhatsApp e Chat): pílula com ícone e rótulo, mesmo tamanho nos dois. */
const pillClass =
  "inline-flex h-14 min-w-[8.5rem] items-center justify-center gap-2 rounded-full px-5 text-base font-medium tracking-wide shadow-[var(--shadow-lift)] transition-colors duration-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold max-sm:h-12 max-sm:min-w-[7.25rem] max-sm:px-4 max-sm:text-sm";

const chipClass =
  "inline-flex min-h-10 items-center rounded-full border border-primary/20 bg-card px-3.5 py-1.5 text-left text-sm text-primary transition-colors duration-200 hover:border-gold hover:bg-gold-soft focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold";

/**
 * Chat de atendimento: botões flutuantes no canto inferior direito (WhatsApp e chat). O chat tem três
 * opções: atendimento pelo WhatsApp, agendamento (mensagem pronta para WhatsApp ou e-mail) e conversa
 * com a equipe pela central do CRM (quando o CRM está ligado; senão, encaminha ao WhatsApp).
 */
export function ChatAssistant() {
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState<Message[]>([]);
  const [step, setStep] = useState<Step>({ kind: "idle" });
  const [input, setInput] = useState("");
  const nextId = useRef(1);
  const launcherRef = useRef<HTMLButtonElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);
  const logRef = useRef<HTMLDivElement>(null);
  const client = useRef(createWebchatClient()).current;
  // null = ainda não perguntou ao CRM; false = desligado ou fora do ar (o chat segue só com o assistente).
  const [liveEnabled, setLiveEnabled] = useState<boolean | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [unread, setUnread] = useState(false);
  const [sending, setSending] = useState(false);
  const lastSeq = useRef(0);
  // Pergunta digitada que o visitante quer enviar à equipe pela central (enviada após o consentimento).
  const pendingQuestion = useRef<string | null>(null);
  // Conversa com a IA (só perguntas livres e respostas dela); a IA fica desligada se o servidor disser 503.
  const aiHistory = useRef<{ role: "user" | "assistant"; text: string }[]>([]);
  const aiOff = useRef(false);
  /** Já avisou que a equipe vai responder (conversa com a IA do CRM passada a um advogado)? */
  const teamNoticeShown = useRef(false);
  const [thinking, setThinking] = useState(false);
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

  const start = useCallback(() => {
    setMessages([]);
    setStep({ kind: "idle" });
    bot(REPLIES.welcome);
  }, [bot]);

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
  }, [open, step.kind]);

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
        } else if (m.from === "assistant") {
          // Respostas da IA já aparecem na hora; só voltam ao retomar a conversa.
          if (includeVisitor) bot(m.text, { ai: true });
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
        // Contexto da IA: últimas perguntas do visitante e respostas do assistente.
        aiHistory.current = r.messages
          .filter((m) => m.from !== "team")
          .slice(-10)
          .map((m) => ({ role: m.from === "visitor" ? "user" : "assistant", text: m.text }));
        // Volta ao início: perguntas seguem com a IA (registradas) e a equipe pode responder a qualquer momento.
        setStep({ kind: "idle" });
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
  }, [messages, step, thinking]);

  const run = (action: Action) => {
    switch (action.kind) {
      case "menu":
        setStep({ kind: "idle" });
        bot("Em que mais posso ajudar?");
        break;
      case "attend":
        setStep({ kind: "idle" });
        bot(ATTEND, { whatsapp: true });
        break;
      case "schedule":
        setStep({ kind: "name", subject: action.subject });
        bot(REPLIES.askName);
        break;
      case "live":
        if (liveEnabled === false) {
          pendingQuestion.current = null;
          setStep({ kind: "idle" });
          bot(LIVE.unavailable, { whatsapp: true });
        } else if (token) {
          enterLive();
        } else {
          setStep({ kind: "live-consent" });
          bot(LIVE.consent);
        }
        break;
    }
  };

  /** Entra na conversa com a equipe; se houver pergunta pendente, envia na hora. */
  const enterLive = (name?: string) => {
    setStep({ kind: "live", name });
    const pending = pendingQuestion.current;
    if (pending) {
      pendingQuestion.current = null;
      void sendLive(pending, name);
    } else {
      bot(LIVE.ready);
    }
  };

  const askTeam = (question: string) => {
    pendingQuestion.current = question;
    user("Enviar para a equipe aqui");
    run({ kind: "live" });
  };

  const acceptConsent = () => {
    user("Concordo");
    setStep({ kind: "live-name" });
    bot(LIVE.askName);
  };

  const skipLiveName = () => {
    user("Prefiro não dizer");
    enterLive();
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
      }
      // Resposta automática do CRM (ex.: lista dos dados do contrato), igual ao WhatsApp.
      const auto = r.messages.filter((m) => m.from === "assistant");
      for (const m of auto) bot(m.text, { ai: true });
      if (r.token && !auto.length) bot(LIVE.received);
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
      enterLive(text.slice(0, MAX_NAME));
      return;
    }
    if (step.kind === "live") {
      void sendLive(text.slice(0, 2000), step.name);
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
    // Menu: pergunta livre com resposta automática (IA; sem IA, respostas prontas).
    void answer(text.slice(0, 2000));
  };

  /** Pergunta à IA do site. Devolve null se ela estiver desligada ou falhar (usa as respostas prontas). */
  /**
   * Registra a pergunta na central do CRM (com consentimento). Devolve o token do visitante, se houver, e a
   * resposta automática do CRM (pedido de contrato e conferência dos dados, igual ao WhatsApp), se houver.
   */
  const recordQuestion = async (
    text: string,
  ): Promise<{ token: string | null; autoReplies: string[]; crm: boolean }> => {
    if (liveEnabled !== true) return { token: null, autoReplies: [], crm: false };
    try {
      const r = await client.send(token ? { text, token } : { text, consent: true });
      for (const m of r.messages) lastSeq.current = Math.max(lastSeq.current, m.seq);
      const autoReplies = r.messages.filter((m) => m.from === "assistant").map((m) => m.text);
      const crm = r.assistant === "crm";
      if (r.token) {
        saveToken(r.token);
        resumed.current = true;
        setToken(r.token);
        return { token: r.token, autoReplies, crm };
      }
      return { token, autoReplies, crm };
    } catch (err) {
      if (err instanceof WebchatError && err.status === 401) {
        saveToken(null);
        setToken(null);
      }
      return { token: null, autoReplies: [], crm: false };
    }
  };

  const askAi = async (question: string, crmToken: string | null): Promise<string | null> => {
    if (aiOff.current) return null;
    const history = [...aiHistory.current, { role: "user" as const, text: question }].slice(-11);
    while (history[0]?.role === "assistant") history.shift();
    try {
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ messages: history, ...(crmToken ? { token: crmToken } : {}) }),
      });
      if (res.status === 503 || res.status === 404) aiOff.current = true;
      if (!res.ok) return null;
      const data = (await res.json()) as { reply?: unknown; seq?: unknown };
      if (typeof data.reply !== "string" || !data.reply.trim()) return null;
      if (typeof data.seq === "number") lastSeq.current = Math.max(lastSeq.current, data.seq);
      aiHistory.current = [...history, { role: "assistant", text: data.reply }];
      return data.reply;
    } catch {
      return null;
    }
  };

  const answer = async (question: string) => {
    const r = autoReply(question, AREAS);
    // Agendamento só para pergunta curta de uma linha: uma lista de dados ("consultor", "marcar"...) não vira agendamento.
    const shortQuestion = !question.includes("\n") && question.length <= 200;
    if (r.kind === "schedule" && shortQuestion) {
      setStep({ kind: "name", subject: r.subject });
      bot(r.text);
      return;
    }
    if (!hasConsent() && !token) {
      setStep({ kind: "ask-consent", question });
      bot(ASK.consent);
      return;
    }
    setStep({ kind: "idle" });
    setThinking(true);
    const recorded = await recordQuestion(question);
    if (recorded.autoReplies.length) {
      // O CRM já respondeu por regra (ex.: lista dos dados do contrato): a IA não recebe esses dados.
      setThinking(false);
      for (const text of recorded.autoReplies) bot(text, { ai: true });
      aiHistory.current = [
        ...aiHistory.current,
        { role: "user" as const, text: question.slice(0, 1000) },
        ...recorded.autoReplies.map((text) => ({
          role: "assistant" as const,
          text: text.slice(0, 1000),
        })),
      ].slice(-11);
      return;
    }
    if (recorded.crm) {
      // A IA do CRM atende esta conversa e já passou a um advogado (por isso não respondeu): a IA do site não entra.
      setThinking(false);
      if (!teamNoticeShown.current) {
        teamNoticeShown.current = true;
        bot("Recebemos a sua mensagem. Um advogado do escritório vai responder por aqui em breve.");
      }
      return;
    }
    const crmToken = recorded.token;
    const reply = await askAi(question.slice(0, 1000), crmToken);
    setThinking(false);
    if (reply) {
      bot(reply, { ai: true });
      return;
    }
    if (r.kind === "team") {
      bot(r.text, { teamAsk: question });
      return;
    }
    if (r.kind === "schedule") {
      // Texto longo que citou agendamento: oferece falar com a equipe em vez de abrir o agendamento.
      bot("Obrigado! Para isso, fale com a nossa equipe. Escolha como prefere enviar:", {
        teamAsk: question,
      });
      return;
    }
    const area = r.areaSlug ? AREAS.find((a) => a.slug === r.areaSlug) : undefined;
    bot(r.text, {
      ...(r.whatsapp ? { whatsapp: true } : {}),
      ...(r.map ? { map: true } : {}),
      ...(area ? { area: { slug: area.slug, title: area.title } } : {}),
    });
  };

  const acceptAsk = () => {
    if (step.kind !== "ask-consent") return;
    saveConsent();
    user("Concordo");
    void answer(step.question);
  };

  const declineAsk = () => {
    user("Não concordo");
    setStep({ kind: "idle" });
    bot(ASK.declined, { whatsapp: true });
  };

  const last = messages.at(-1);
  // A conversa começou quando o visitante já escreveu ou escolheu algo.
  const conversationStarted = messages.some((m) => m.from === "user");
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
              : "Digite sua pergunta";
  // A caixa de texto fica sempre visível, menos enquanto o visitante decide o consentimento (LGPD).
  const acceptsText = step.kind !== "live-consent" && step.kind !== "ask-consent";

  return (
    <>
      <div className="fixed right-[max(1rem,env(safe-area-inset-right))] bottom-[max(1rem,env(safe-area-inset-bottom))] z-50 flex items-center gap-3">
        <a
          href={WHATSAPP_LINK}
          {...EXTERNAL_LINK}
          aria-label={`Conversar no WhatsApp ${PHONE_LABEL} (abre em nova aba)`}
          title={`WhatsApp ${PHONE_LABEL}`}
          className={`wa-react ${pillClass} bg-whatsapp-strong text-white hover:bg-whatsapp-strong/90`}
        >
          <WhatsappIcon className="h-6 w-6 shrink-0 max-sm:h-5 max-sm:w-5" />
          <span aria-hidden="true">WhatsApp</span>
        </a>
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
          className={`relative ${pillClass} bg-primary text-primary-foreground ring-2 ring-gold/70 hover:bg-primary/90`}
        >
          {open ? (
            <X className="h-6 w-6 shrink-0 max-sm:h-5 max-sm:w-5" aria-hidden />
          ) : (
            <MessageCircle className="h-6 w-6 shrink-0 max-sm:h-5 max-sm:w-5" aria-hidden />
          )}
          <span aria-hidden="true">{open ? "Fechar" : "Chat"}</span>
          {unread && !open && (
            <span className="absolute top-0 right-0 h-3.5 w-3.5 rounded-full border-2 border-background bg-gold">
              <span className="sr-only">Nova resposta da equipe</span>
            </span>
          )}
        </button>
      </div>

      {open && (
        <section
          id={`${titleId}-panel`}
          role="dialog"
          aria-labelledby={titleId}
          onKeyDown={(e) => {
            if (e.key === "Escape") closePanel();
          }}
          className="fixed right-[max(1rem,env(safe-area-inset-right))] bottom-[calc(max(1rem,env(safe-area-inset-bottom))+4.5rem)] z-50 flex h-[min(42rem,calc(100dvh-7rem))] w-[min(27rem,calc(100vw-2rem))] flex-col overflow-hidden rounded-2xl border border-border bg-background text-foreground shadow-[var(--shadow-lift)] motion-safe:animate-in motion-safe:fade-in motion-safe:slide-in-from-bottom-2 max-sm:bottom-[calc(max(1rem,env(safe-area-inset-bottom))+3.75rem)]"
        >
          <header className="flex items-start justify-between gap-3 bg-primary px-4 py-3 text-primary-foreground">
            <div>
              <h2 id={titleId} className="font-display text-lg leading-tight">
                Atendimento Fujii
              </h2>
              <p className="text-xs text-primary-foreground/75">
                {step.kind === "live"
                  ? "Conversa com a equipe do escritório"
                  : "Fujii Advocacia & Consultoria Jurídica"}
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
            className="flex-1 space-y-4 overflow-y-auto bg-muted/30 px-4 py-4 text-[0.9375rem] leading-relaxed"
          >
            {messages.map((m) =>
              m.from === "user" ? (
                <p
                  key={m.id}
                  className="ml-auto w-fit max-w-[85%] rounded-2xl rounded-br-sm bg-primary px-3 py-2 whitespace-pre-line text-primary-foreground"
                >
                  {m.text}
                </p>
              ) : (
                <div key={m.id} className="max-w-[90%] space-y-2">
                  {m.team && (
                    <p className="text-xs font-medium tracking-wide text-gold-ink">Equipe Fujii</p>
                  )}
                  {m.ai && (
                    <p className="text-xs tracking-wide text-muted-foreground">
                      Fujii Advocacia &amp; Consultoria Jurídica
                    </p>
                  )}
                  <p
                    className={`w-fit rounded-2xl rounded-bl-sm border px-3 py-2 whitespace-pre-line text-card-foreground ${m.team ? "border-gold/50 bg-gold-soft/60" : "border-border bg-card"}`}
                  >
                    {m.text}
                  </p>
                  {m.whatsapp && (
                    <a href={WHATSAPP_LINK} {...EXTERNAL_LINK} className={chipClass}>
                      <WhatsappIcon className="mr-1.5 h-4 w-4 text-whatsapp-strong" />
                      Abrir WhatsApp
                    </a>
                  )}
                  {m.map && (
                    <a href={MAPS_DIRECTIONS_LINK} {...EXTERNAL_LINK} className={chipClass}>
                      <MapPin className="mr-1.5 h-4 w-4 text-gold-ink" aria-hidden />
                      Como chegar
                    </a>
                  )}
                  {m.area && (
                    <div className="flex flex-wrap gap-2">
                      <button
                        type="button"
                        className={chipClass}
                        onClick={() =>
                          choose("Agendar atendimento", {
                            kind: "schedule",
                            subject: m.area?.title,
                          })
                        }
                      >
                        Agendar atendimento
                      </button>
                      <a href={`/areas/${m.area.slug}`} className={chipClass}>
                        Saiba mais sobre {m.area.title}
                        <ArrowRight className="ml-1.5 h-4 w-4" aria-hidden />
                      </a>
                    </div>
                  )}
                  {m.teamAsk && (
                    <div className="flex flex-wrap gap-2">
                      {liveEnabled !== false && (
                        <button
                          type="button"
                          className={chipClass}
                          onClick={() => askTeam(m.teamAsk ?? "")}
                        >
                          <MessageCircle className="mr-1.5 h-4 w-4 text-gold-ink" aria-hidden />
                          Enviar para a equipe aqui
                        </button>
                      )}
                      <a
                        href={whatsappLink(`Olá! Vim pelo site e tenho uma dúvida: ${m.teamAsk}`)}
                        {...EXTERNAL_LINK}
                        className={chipClass}
                      >
                        <WhatsappIcon className="mr-1.5 h-4 w-4 text-whatsapp-strong" />
                        Enviar pelo WhatsApp
                      </a>
                    </div>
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

            {thinking && (
              <p
                className="w-fit rounded-2xl rounded-bl-sm border border-border bg-card px-3 py-2 text-muted-foreground"
                aria-label="Digitando resposta"
              >
                <span className="motion-safe:animate-pulse">Digitando…</span>
              </p>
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
            {step.kind === "ask-consent" && (
              <div className="flex flex-wrap gap-2">
                <button type="button" className={chipClass} onClick={acceptAsk}>
                  Concordo
                </button>
                <button type="button" className={chipClass} onClick={declineAsk}>
                  Não concordo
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
            {/* Menu só antes da primeira mensagem do visitante: depois, a conversa ocupa o espaço. */}
            {step.kind === "idle" && !conversationStarted && last?.from === "bot" && !thinking && (
              <div className="flex flex-wrap gap-2" role="group" aria-label="Opções">
                {MENU.map((o) => (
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

          {acceptsText && (
            <form
              onSubmit={onSubmit}
              className="flex items-center gap-2 border-t border-border bg-card px-3 py-3"
            >
              <label htmlFor={inputId} className="sr-only">
                {placeholder}
              </label>
              <textarea
                ref={inputRef}
                id={inputId}
                value={input}
                rows={1}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={(e) => {
                  // Enter envia; Shift+Enter (ou Enter no celular) quebra a linha, para colar a lista do contrato.
                  if (e.key !== "Enter" || e.shiftKey || e.nativeEvent.isComposing) return;
                  if (window.matchMedia?.("(pointer: coarse)").matches) return;
                  e.preventDefault();
                  e.currentTarget.form?.requestSubmit();
                }}
                maxLength={
                  step.kind === "live"
                    ? 2000
                    : step.kind === "summary"
                      ? MAX_SUMMARY
                      : step.kind === "name" || step.kind === "live-name"
                        ? MAX_NAME
                        : 2000
                }
                placeholder={placeholder}
                autoComplete={step.kind === "name" || step.kind === "live-name" ? "name" : "off"}
                className="field-sizing-content max-h-40 min-h-11 flex-1 resize-none rounded-xl border border-input bg-background px-3 py-2.5 text-sm placeholder:text-muted-foreground focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-gold"
              />
              <button
                type="submit"
                aria-label="Enviar mensagem"
                disabled={!input.trim() || sending || thinking}
                className="inline-flex h-11 w-11 items-center justify-center rounded-xl bg-primary text-primary-foreground transition-opacity disabled:opacity-40 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold"
              >
                <Send className="h-4 w-4" aria-hidden />
              </button>
            </form>
          )}
          {step.kind !== "live" && (
            <p className="bg-card px-4 pb-2 text-[11px] leading-snug text-muted-foreground">
              {AUTO_DISCLAIMER}
            </p>
          )}
        </section>
      )}
    </>
  );
}
