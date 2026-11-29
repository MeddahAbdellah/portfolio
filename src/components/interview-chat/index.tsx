import { Component, useCallback, useEffect, useRef, useState } from "react";
import type { ErrorInfo, FormEvent, KeyboardEvent, MouseEvent as ReactMouseEvent, ReactNode } from "react";
import { ArrowUp, ArrowUpLeft, ChevronsLeft, ChevronsRight, RotateCcw, X } from "lucide-react";
import ReactMarkdown from "react-markdown";
import type { Components } from "react-markdown";
import remarkGfm from "remark-gfm";
import styles from "./interview-chat.module.css";

type Message = { role: "user" | "assistant"; content: string };
type Go = (event: ReactMouseEvent<HTMLElement>, id: string) => void;
type Lang = "en" | "fr";

const LOG_PREFIX = "[AskAbdallah]";
const printable = (details?: Record<string, unknown>) => (details ? JSON.stringify(details) : "");
const log = (event: string, details?: Record<string, unknown>) => console.info(`${LOG_PREFIX} ${event} ${printable(details)}`);
const logWarning = (event: string, details?: Record<string, unknown>) => console.warn(`${LOG_PREFIX} ${event} ${printable(details)}`);
const logError = (event: string, details: Record<string, unknown>) => console.error(`${LOG_PREFIX} ${event} ${printable(details)}`);

// The chat's words, in the page's language. Written for visitors who have not read anything yet.
const EN = {
  chat: "Chat with Abdallah AI",
  status: "Ask me about his work",
  welcome: "Hi, I’m Abdallah’s AI assistant. Ask me anything about his experience, projects or skills. I’ll answer in a few lines and scroll the page to the work that shows it.",
  starters: ["Who is Abdallah, in 30 seconds?", "What has he built with AI?", "What’s his most impressive result?", "Has he led engineering teams?", "How does he work with users?"],
  startHere: "Not sure where to start?",
  newChat: "New chat",
  bigger: "Make the chat bigger",
  smaller: "Make the chat smaller",
  close: "Close the chat",
  onThisPage: "On this page",
  colon: ": ",
  hiringFor: "Hiring for",
  top: "Top of the page",
  placeholder: "Ask anything about Abdallah…",
  inputLabel: "Your question for Abdallah AI",
  send: "Send",
  keys: "Enter to send · Shift + Enter for a new line",
  disclaimer: "Answers are AI-generated",
  assistant: "Abdallah AI: ",
  you: "You: ",
  typing: "Abdallah AI is typing",
  failed: "That didn’t go through",
  retry: "Try again",
  crashed: "The chat hit a browser error",
  crashDetails: "Details are in the developer console under",
  reload: "Reload the page",
  errors: {
    timeout: "The assistant timed out. Please try again.",
    unavailable: "The assistant is temporarily unavailable.",
    invalid: "The assistant returned an invalid response.",
    empty: "The assistant returned an empty response.",
    generic: "Something went wrong. Please try again.",
  },
};
type Text = typeof EN;
const FR: Text = {
  chat: "Discuter avec Abdallah AI",
  status: "Posez-moi vos questions sur son travail",
  welcome: "Bonjour, je suis l’assistant IA d’Abdallah. Posez-moi vos questions sur son expérience, ses projets ou ses compétences : je réponds en quelques lignes et je fais défiler la page jusqu’au travail qui le montre.",
  starters: ["Qui est Abdallah, en 30 secondes ?", "Qu’a-t-il construit avec l’IA ?", "Quel est son résultat le plus marquant ?", "A-t-il dirigé des équipes techniques ?", "Comment travaille-t-il avec les utilisateurs ?"],
  startHere: "Vous ne savez pas par où commencer ?",
  newChat: "Nouvelle conversation",
  bigger: "Agrandir le chat",
  smaller: "Réduire le chat",
  close: "Fermer le chat",
  onThisPage: "Sur cette page",
  colon: " : ",
  hiringFor: "Recrutement",
  top: "Haut de la page",
  placeholder: "Posez une question sur Abdallah…",
  inputLabel: "Votre question pour Abdallah AI",
  send: "Envoyer",
  keys: "Entrée pour envoyer · Maj + Entrée pour aller à la ligne",
  disclaimer: "Réponses générées par IA",
  assistant: "Abdallah AI : ",
  you: "Vous : ",
  typing: "Abdallah AI écrit",
  failed: "Le message n’est pas passé",
  retry: "Réessayer",
  crashed: "Le chat a rencontré une erreur du navigateur",
  crashDetails: "Les détails sont dans la console de développement, sous",
  reload: "Recharger la page",
  errors: {
    timeout: "L’assistant a mis trop de temps à répondre. Réessayez.",
    unavailable: "L’assistant est temporairement indisponible.",
    invalid: "L’assistant a renvoyé une réponse invalide.",
    empty: "L’assistant a renvoyé une réponse vide.",
    generic: "Une erreur est survenue. Réessayez.",
  },
};
const TEXT: Record<Lang, Text> = { en: EN, fr: FR };

// Matches the shell breakpoint in schematic.css: below it the chat is a bottom bar that opens into a sheet.
const PHONE = "(max-width: 860px)";
// Slightly longer than the column's width transition in interview-chat.module.css.
const RESIZE_MS = 520;

const isPhone = () => window.matchMedia(PHONE).matches;
const reducedMotion = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const decode = (value: string) => {
  try {
    return decodeURIComponent(value);
  } catch {
    return value;
  }
};

/** True when an id is a place on the page: a case, a company's section, or a hiring need. */
const onPage = (id: string) => Boolean(id && (document.getElementById(id) || document.getElementById(`need-${id}`)));

/** The places on the page an answer links to, in order of first mention. */
function linkedPlaces(markdown: string): string[] {
  const ids: string[] = [];
  for (const match of markdown.matchAll(/\]\(#([^)\s]+)\)/g)) {
    const id = decode(match[1] ?? "");
    if (!ids.includes(id) && onPage(id)) ids.push(id);
  }
  return ids;
}

/** A short label for a place on the page, such as “Sanofi: A shared agent that…” or a hiring need. */
function placeLabel(id: string, t: Text): string {
  const target = document.getElementById(id);
  if (!target) return `${t.hiringFor}${t.colon}${document.getElementById(`need-${id}`)?.textContent?.trim() ?? id}`;
  if (id === "top") return t.top;
  const isCase = target.matches("article");
  const owner = (isCase ? target.parentElement : target)?.closest("section.co[id], .pairg > div[id]");
  const company = owner?.querySelector(".coh h2")?.textContent?.trim();
  const title = isCase ? target.querySelector(":scope > h3")?.textContent?.trim() : undefined;
  return [company, title].filter(Boolean).join(t.colon) || id;
}

/**
 * Shows a place on the page. A case or a company's section scrolls into view; a case also takes the
 * highlighter across its title, and the URL follows without adding history. A hiring need opens in
 * “What are you hiring for?” through the URL hash, and that panel comes into view.
 * Returns the element now in view, to hold still if the columns resize.
 */
function showOnPage(id: string, smooth: boolean): Element | null {
  const target = document.getElementById(id);
  if (target) {
    document.querySelectorAll(".cited").forEach((element) => element.classList.remove("cited"));
    if (target.matches("article")) target.classList.add("cited");
    if (window.location.hash.slice(1) !== id) history.replaceState(history.state, "", `#${id}`);
  } else if (document.getElementById(`need-${id}`)) {
    if (window.location.hash.slice(1) !== id) window.location.hash = id;
  } else {
    return null;
  }
  const anchor = target ?? document.getElementById("board");
  anchor?.scrollIntoView({ block: "start", behavior: smooth && !reducedMotion() ? "smooth" : "auto" });
  return anchor;
}

/** Follows a link inside the page the way the browser would, for clicks made while the chat is wide. */
function followLink(id: string): Element | null {
  if (!onPage(id)) return null;
  if (window.location.hash.slice(1) !== id) window.location.hash = id;
  const anchor = document.getElementById(id) ?? document.getElementById("board");
  anchor?.scrollIntoView({ block: "start" });
  return anchor;
}

/** The page element nearest the top of the screen, i.e. what the reader is looking at. */
function readingAnchor(): Element | null {
  const paper = document.getElementById("paper");
  if (!paper) return null;
  const box = paper.getBoundingClientRect();
  for (let y = 40; y < window.innerHeight * 0.6; y += 30) {
    for (const fraction of [0.3, 0.55]) {
      const element = document.elementFromPoint(box.left + box.width * fraction, y);
      if (element && element !== paper && paper.contains(element) && element.getBoundingClientRect().height < window.innerHeight * 0.4) return element;
    }
  }
  return null;
}

/** Chips under an answer for each part of the page it mentions, so the visitor can jump there. */
function Places({ markdown, onGo, t }: { markdown: string; onGo: Go; t: Text }) {
  const ids = linkedPlaces(markdown);
  if (!ids.length) return null;
  return (
    <div className={styles.places}>
      <span className={styles.placesLabel}>{t.onThisPage}</span>
      {ids.map((id) => {
        const label = placeLabel(id, t);
        return (
          <button type="button" key={id} className={styles.jump} title={label} onClick={(event) => onGo(event, id)}>
            <ArrowUpLeft size={14} aria-hidden="true" />
            <span>{label}</span>
          </button>
        );
      })}
    </div>
  );
}

/** The assistant's avatar: Abdallah's initial on the theme's accent disc. */
function Face({ className = "" }: { className?: string | undefined }) {
  return (
    <span className={`${styles.face} ${className}`} aria-hidden="true">
      A
    </span>
  );
}

class ChatErrorBoundary extends Component<{ children: ReactNode; t: Text }, { error: Error | null }> {
  override state = { error: null as Error | null };
  static getDerivedStateFromError(error: Error) {
    return { error };
  }
  override componentDidCatch(error: Error, info: ErrorInfo) {
    logError("React render failure", { name: error.name, message: error.message, stack: error.stack, componentStack: info.componentStack });
  }
  override render() {
    const { t } = this.props;
    return this.state.error ? (
      <aside className={styles.chat} aria-label={t.chat}>
        <div className={styles.fault} role="alert">
          <b>{t.crashed}</b>
          <p>
            {t.crashDetails} <code>{LOG_PREFIX}</code>.
          </p>
          <button type="button" onClick={() => window.location.reload()}>
            {t.reload}
          </button>
        </div>
      </aside>
    ) : (
      this.props.children
    );
  }
}

function InterviewChatContent({ lang }: { lang: Lang }) {
  const t = TEXT[lang];
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [failedQuestion, setFailedQuestion] = useState("");
  const [engaged, setEngagedState] = useState(false);
  const engagedRef = useRef(false);
  const pinRun = useRef(0);
  const resizeEnds = useRef(0);
  const asideRef = useRef<HTMLElement>(null);
  const logRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);
  const followLog = useRef(true);

  const stopPinning = useCallback(() => {
    pinRun.current += 1;
    document.documentElement.classList.remove("pinning");
  }, []);

  /**
   * Holds `anchor` at the same height on screen while the columns resize, so the reader keeps their
   * place. The reader scrolling (wheel, touch or keys) takes over at once.
   */
  const pin = useCallback(
    (anchor: Element, top: number) => {
      const run = ++pinRun.current;
      const root = document.documentElement;
      root.classList.add("pinning");
      const until = performance.now() + RESIZE_MS;
      const inputs = ["wheel", "touchstart", "keydown"] as const;
      const release = () => {
        if (run === pinRun.current) stopPinning();
      };
      const finish = () => inputs.forEach((type) => window.removeEventListener(type, release));
      inputs.forEach((type) => window.addEventListener(type, release, { passive: true }));
      const step = () => {
        if (run !== pinRun.current) return finish();
        const drift = anchor.getBoundingClientRect().top - top;
        if (Math.abs(drift) >= 1) window.scrollBy(0, drift);
        if (performance.now() < until) return requestAnimationFrame(step);
        root.classList.remove("pinning");
        return finish();
      };
      requestAnimationFrame(step);
    },
    [stopPinning],
  );

  /** Talking to the chat gives it half the screen; going back to the page gives it a quarter. */
  const setEngaged = useCallback(
    (next: boolean, anchor?: Element | null) => {
      if (engagedRef.current === next) return;
      engagedRef.current = next;
      setEngagedState(next);
      const phone = isPhone();
      const pinned = phone ? null : anchor === undefined ? readingAnchor() : anchor;
      const top = pinned?.getBoundingClientRect().top;
      document.documentElement.dataset["chat"] = next ? "open" : "idle";
      if (!phone) resizeEnds.current = performance.now() + RESIZE_MS;
      if (pinned && top !== undefined) pin(pinned, top);
    },
    [pin],
  );

  useEffect(() => {
    const aside = asideRef.current;
    if (!aside) return;
    // composedPath() is recorded at dispatch, so it still holds the chat when React has already
    // re-rendered the clicked element away (a starter question disappears once it is sent).
    const inChat = (event: Event) => event.composedPath().includes(aside);
    // Controls marked data-chat-keep (the dev theme picker) leave the chat's size alone.
    const kept = (event: Event) => event.composedPath().some((node) => node instanceof Element && node.hasAttribute("data-chat-keep"));
    const onClick = (event: MouseEvent) => {
      const target = event.target;
      if (!(target instanceof Node)) return;
      if (inChat(event)) {
        setEngaged(true);
        return;
      }
      if (!engagedRef.current || isPhone() || kept(event)) return;
      // Someone selecting text on the page wants it to hold still.
      if (window.getSelection()?.isCollapsed === false) return;
      const element = target instanceof Element ? target : target.parentElement;
      // A link within the page (a proof, a company, “back to the top”) jumps elsewhere:
      // follow it now and hold its destination still, rather than the link left behind.
      const href = element?.closest('a[href^="#"]')?.getAttribute("href");
      const destination = href && !event.defaultPrevented ? decode(href.slice(1)) : "";
      if (destination && onPage(destination)) {
        event.preventDefault();
        setEngaged(false, followLink(destination));
        return;
      }
      const small = element && element.isConnected && element.getBoundingClientRect().height < window.innerHeight * 0.4;
      setEngaged(false, small ? element : undefined);
    };
    const onFocusIn = (event: FocusEvent) => {
      const target = event.target;
      if (!(target instanceof Element)) return;
      const keyboard = target.matches(":focus-visible");
      if (inChat(event)) {
        if (keyboard || target === inputRef.current) setEngaged(true);
      } else if (keyboard && engagedRef.current && !isPhone() && !kept(event)) {
        setEngaged(false, target);
      }
    };
    document.addEventListener("click", onClick);
    document.addEventListener("focusin", onFocusIn);
    return () => {
      document.removeEventListener("click", onClick);
      document.removeEventListener("focusin", onFocusIn);
    };
  }, [setEngaged]);

  useEffect(() => {
    const element = logRef.current;
    if (element && followLog.current) element.scrollTop = element.scrollHeight;
  }, [messages, loading, error]);

  useEffect(() => {
    const element = inputRef.current;
    if (!element) return;
    // Grow with what is typed; an empty box keeps its one-line height whatever the placeholder does.
    element.style.height = "";
    if (input) element.style.height = `${Math.min(element.scrollHeight, 160)}px`;
  }, [input]);

  function close() {
    setEngaged(false);
    inputRef.current?.blur();
  }

  /** A link or chip in an answer: show that part of the page and give the page more room. */
  const go: Go = (event, id) => {
    event.preventDefault();
    event.stopPropagation();
    if (!onPage(id)) return;
    if (isPhone()) {
      close();
      requestAnimationFrame(() => showOnPage(id, false));
    } else {
      setEngaged(false, showOnPage(id, false));
    }
  };

  const markdown: Components = {
    a: ({ href, children }) =>
      href?.startsWith("#") ? (
        <a href={href} className={styles.place} onClick={(event) => go(event, decode(href.slice(1)))}>
          {children}
        </a>
      ) : (
        <a href={href} target="_blank" rel="noreferrer">
          {children}
        </a>
      ),
  };

  async function send(question = input, retrying = false) {
    const content = question.trim();
    if (!content || loading) return;
    const startedAt = performance.now();
    const base = retrying && messages.at(-1)?.role === "user" ? messages.slice(0, -1) : messages;
    const next: Message[] = [...base, { role: "user", content }];
    followLog.current = true;
    setEngaged(true);
    setMessages(next);
    setInput("");
    setError("");
    setFailedQuestion("");
    setLoading(true);
    log("Sending interview question", { messageCount: next.length, questionLength: content.length });
    try {
      const response = await fetch("/api/chat", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ messages: next, language: lang }) });
      const requestId = response.headers.get("x-request-id");
      if (!response.ok) {
        const data = await response.json().catch(() => ({}));
        const serverError = typeof data.error === "string" ? data.error : "";
        // Server messages are in English; the French page shows its own.
        throw new Error(response.status === 504 ? t.errors.timeout : (lang === "en" && serverError) || t.errors.unavailable);
      }
      if (!response.body) throw new Error(t.errors.invalid);
      const reader = response.body.getReader();
      const decoder = new TextDecoder();
      let buffer = "";
      let answer = "";
      let chunkCount = 0;
      let receivedDone = false;
      let shown = false;
      let firstDeltaAt: number | undefined;
      while (true) {
        const { done, value } = await reader.read();
        if (value) chunkCount += 1;
        buffer += decoder.decode(value, { stream: !done });
        const lines = buffer.split("\n");
        buffer = done ? "" : lines.pop() || "";
        for (const line of lines) {
          if (!line.trim()) continue;
          const event = JSON.parse(line) as { type: "delta" | "error" | "done"; delta?: string; error?: string };
          if (event.type === "error") throw new Error((lang === "en" && event.error) || t.errors.unavailable);
          if (event.type === "done") receivedDone = true;
          if (event.type === "delta" && event.delta) {
            firstDeltaAt ??= performance.now();
            answer += event.delta;
            setMessages([...next, { role: "assistant", content: answer }]);
            // As soon as the answer links its first part of the page, scroll the page there,
            // once the columns have finished resizing so the target holds its position.
            const [first] = shown ? [] : linkedPlaces(answer);
            if (first) {
              shown = true;
              window.setTimeout(() => {
                stopPinning();
                showOnPage(first, true);
              }, Math.max(0, resizeEnds.current - performance.now()));
            }
          }
        }
        if (done) break;
      }
      if (!answer.trim()) throw new Error(t.errors.empty);
      if (!receivedDone) logWarning("Chat stream closed after output without a done marker", { requestId, outputLength: answer.length, chunkCount });
      log("Chat stream completed", {
        requestId,
        receivedDone,
        outputLength: answer.length,
        chunkCount,
        timeToFirstDeltaMs: firstDeltaAt ? Math.round(firstDeltaAt - startedAt) : undefined,
        durationMs: Math.round(performance.now() - startedAt),
      });
    } catch (cause) {
      const message = cause instanceof Error ? cause.message : t.errors.generic;
      logError("Interview request failed", { name: cause instanceof Error ? cause.name : "UnknownError", message, durationMs: Math.round(performance.now() - startedAt) });
      setMessages(next);
      setFailedQuestion(content);
      setError(message);
    } finally {
      setLoading(false);
    }
  }

  function reset() {
    setMessages([]);
    setError("");
    setFailedQuestion("");
    followLog.current = true;
  }

  function onComposerKeyDown(event: KeyboardEvent<HTMLTextAreaElement>) {
    if (event.key === "Enter" && !event.shiftKey && !event.nativeEvent.isComposing) {
      event.preventDefault();
      void send();
    }
  }

  function onPanelKeyDown(event: KeyboardEvent<HTMLElement>) {
    if (event.key === "Escape" && engagedRef.current) {
      event.preventDefault();
      if (isPhone()) close();
      else setEngaged(false);
    }
  }

  const waiting = loading && messages.at(-1)?.role === "user";

  return (
    <aside ref={asideRef} className={styles.chat} aria-label={t.chat} onKeyDown={onPanelKeyDown}>
      <header className={styles.top}>
        <Face className={styles.big} />
        <div className={styles.who}>
          <h2 className={styles.title}>Abdallah AI</h2>
          <p className={styles.status}>{t.status}</p>
        </div>
        <div className={styles.tools}>
          {messages.length > 0 && (
            <button type="button" className={styles.icon} onClick={reset} title={t.newChat} aria-label={t.newChat}>
              <RotateCcw size={17} aria-hidden="true" />
            </button>
          )}
          <button
            type="button"
            className={`${styles.icon} ${styles.size}`}
            title={engaged ? t.smaller : t.bigger}
            aria-label={engaged ? t.smaller : t.bigger}
            onClick={(event) => {
              event.stopPropagation();
              setEngaged(!engagedRef.current);
            }}
          >
            {engaged ? <ChevronsRight size={19} aria-hidden="true" /> : <ChevronsLeft size={19} aria-hidden="true" />}
          </button>
          <button
            type="button"
            className={`${styles.icon} ${styles.close}`}
            title={t.close}
            aria-label={t.close}
            onClick={(event) => {
              event.stopPropagation();
              close();
            }}
          >
            <X size={20} aria-hidden="true" />
          </button>
        </div>
      </header>

      <div
        ref={logRef}
        className={styles.log}
        onScroll={() => {
          const element = logRef.current;
          if (element) followLog.current = element.scrollHeight - element.scrollTop - element.clientHeight < 60;
        }}
      >
        <ol className={styles.thread} aria-live="polite" aria-busy={loading}>
          <li className={`${styles.row} ${styles.bot}`}>
            <Face />
            <div className={styles.stack}>
              <div className={styles.bubble}>
                <span className={styles.sr}>{t.assistant}</span>
                {t.welcome}
              </div>
            </div>
          </li>
          {messages.map((message, index) =>
            message.role === "user" ? (
              <li key={index} className={`${styles.row} ${styles.me}`}>
                <p className={styles.mine}>
                  <span className={styles.sr}>{t.you}</span>
                  {message.content}
                </p>
              </li>
            ) : (
              <li key={index} className={`${styles.row} ${styles.bot}`}>
                <Face />
                <div className={styles.stack}>
                  <div className={styles.bubble}>
                    <span className={styles.sr}>{t.assistant}</span>
                    <ReactMarkdown remarkPlugins={[remarkGfm]} components={markdown}>
                      {message.content}
                    </ReactMarkdown>
                  </div>
                  <Places markdown={message.content} onGo={go} t={t} />
                </div>
              </li>
            ),
          )}
          {waiting && (
            <li className={`${styles.row} ${styles.bot}`}>
              <Face />
              <div className={`${styles.bubble} ${styles.typing}`} role="status" aria-label={t.typing}>
                <i />
                <i />
                <i />
              </div>
            </li>
          )}
        </ol>

        {error && (
          <div className={styles.fault} role="alert">
            <b>{t.failed}</b>
            <p>{error}</p>
            <button type="button" onClick={() => void send(failedQuestion, true)}>
              {t.retry}
            </button>
          </div>
        )}

        {messages.length === 0 && (
          <div className={styles.starters}>
            <p>{t.startHere}</p>
            <div>
              {t.starters.map((prompt) => (
                <button type="button" key={prompt} onClick={() => void send(prompt)}>
                  {prompt}
                </button>
              ))}
            </div>
          </div>
        )}
      </div>

      <form
        className={styles.composer}
        onSubmit={(event: FormEvent) => {
          event.preventDefault();
          void send();
        }}
      >
        <Face className={styles.barFace} />
        <div className={styles.field}>
          <textarea
            ref={inputRef}
            value={input}
            onChange={(event) => {
              setInput(event.target.value);
              if (!engagedRef.current) setEngaged(true);
            }}
            onKeyDown={onComposerKeyDown}
            rows={1}
            placeholder={t.placeholder}
            aria-label={t.inputLabel}
          />
          <button type="submit" disabled={!input.trim() || loading} aria-label={t.send}>
            <ArrowUp size={18} aria-hidden="true" />
          </button>
        </div>
        <p className={styles.hint}>
          <span>{t.keys}</span>
          <span>{t.disclaimer}</span>
        </p>
      </form>
    </aside>
  );
}

export function InterviewChat({ lang = "en" }: { lang?: Lang }) {
  return (
    <ChatErrorBoundary t={TEXT[lang]}>
      <InterviewChatContent lang={lang} />
    </ChatErrorBoundary>
  );
}
