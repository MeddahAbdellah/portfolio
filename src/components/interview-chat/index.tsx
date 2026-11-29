import { Component, useCallback, useEffect, useRef, useState } from "react";
import type { ErrorInfo, FormEvent, KeyboardEvent, MouseEvent as ReactMouseEvent, ReactNode } from "react";
import { ArrowUp, ArrowUpLeft, ChevronsLeft, ChevronsRight, RotateCcw, X } from "lucide-react";
import ReactMarkdown from "react-markdown";
import type { Components } from "react-markdown";
import remarkGfm from "remark-gfm";
import styles from "./interview-chat.module.css";

type Message = { role: "user" | "assistant"; content: string };
type Go = (event: ReactMouseEvent<HTMLElement>, id: string) => void;

const LOG_PREFIX = "[AskAbdallah]";
const printable = (details?: Record<string, unknown>) => (details ? JSON.stringify(details) : "");
const log = (event: string, details?: Record<string, unknown>) => console.info(`${LOG_PREFIX} ${event} ${printable(details)}`);
const logWarning = (event: string, details?: Record<string, unknown>) => console.warn(`${LOG_PREFIX} ${event} ${printable(details)}`);
const logError = (event: string, details: Record<string, unknown>) => console.error(`${LOG_PREFIX} ${event} ${printable(details)}`);

// Written for visitors who have not read anything yet.
const WELCOME = "Hi, I’m Abdallah’s AI assistant. Ask me anything about his experience, projects or skills. I’ll answer in a few lines and scroll the page to the work that shows it.";
const STARTERS = [
  "Who is Abdallah, in 30 seconds?",
  "What has he built with AI?",
  "What’s his most impressive result?",
  "Has he led engineering teams?",
  "How does he work with users?",
];
const ERRORS = {
  timeout: "The assistant timed out. Please try again.",
  unavailable: "The assistant is temporarily unavailable.",
  invalid: "The assistant returned an invalid response.",
  empty: "The assistant returned an empty response.",
  generic: "Something went wrong. Please try again.",
};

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

/** A short label for a place on the page, such as “Sanofi: A shared agent that…” or a skill. */
function placeLabel(id: string): string {
  const target = document.getElementById(id);
  if (!target) return `Skill: ${document.getElementById(`need-${id}`)?.textContent?.trim() ?? id}`;
  if (id === "top") return "Top of the page";
  const isCase = target.matches("article");
  const owner = (isCase ? target.parentElement : target)?.closest("section.co[id], .pairg > div[id]");
  const company = owner?.querySelector(".coh h2")?.textContent?.trim();
  const title = isCase ? target.querySelector(":scope > h3")?.textContent?.trim() : undefined;
  return [company, title].filter(Boolean).join(": ") || id;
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
function Places({ markdown, onGo }: { markdown: string; onGo: Go }) {
  const ids = linkedPlaces(markdown);
  if (!ids.length) return null;
  return (
    <div className={styles.places}>
      <span className={styles.placesLabel}>On this page</span>
      {ids.map((id) => {
        const label = placeLabel(id);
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

class ChatErrorBoundary extends Component<{ children: ReactNode }, { error: Error | null }> {
  override state = { error: null as Error | null };
  static getDerivedStateFromError(error: Error) {
    return { error };
  }
  override componentDidCatch(error: Error, info: ErrorInfo) {
    logError("React render failure", { name: error.name, message: error.message, stack: error.stack, componentStack: info.componentStack });
  }
  override render() {
    return this.state.error ? (
      <aside className={styles.chat} aria-label="Chat with Abdallah AI">
        <div className={styles.fault} role="alert">
          <b>The chat hit a browser error</b>
          <p>
            Details are in the developer console under <code>{LOG_PREFIX}</code>.
          </p>
          <button type="button" onClick={() => window.location.reload()}>
            Reload the page
          </button>
        </div>
      </aside>
    ) : (
      this.props.children
    );
  }
}

function InterviewChatContent() {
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
      const response = await fetch("/api/chat", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ messages: next }) });
      const requestId = response.headers.get("x-request-id");
      if (!response.ok) {
        const data = await response.json().catch(() => ({}));
        const serverError = typeof data.error === "string" ? data.error : "";
        throw new Error(response.status === 504 ? ERRORS.timeout : serverError || ERRORS.unavailable);
      }
      if (!response.body) throw new Error(ERRORS.invalid);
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
          if (event.type === "error") throw new Error(event.error || ERRORS.unavailable);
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
      if (!answer.trim()) throw new Error(ERRORS.empty);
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
      const message = cause instanceof Error ? cause.message : ERRORS.generic;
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
    <aside ref={asideRef} className={styles.chat} aria-label="Chat with Abdallah AI" onKeyDown={onPanelKeyDown}>
      <header className={styles.top}>
        <Face className={styles.big} />
        <div className={styles.who}>
          <h2 className={styles.title}>Abdallah AI</h2>
          <p className={styles.status}>Ask me about his work</p>
        </div>
        <div className={styles.tools}>
          {messages.length > 0 && (
            <button type="button" className={styles.icon} onClick={reset} title="New chat" aria-label="New chat">
              <RotateCcw size={17} aria-hidden="true" />
            </button>
          )}
          <button
            type="button"
            className={`${styles.icon} ${styles.size}`}
            title={engaged ? "Make the chat smaller" : "Make the chat bigger"}
            aria-label={engaged ? "Make the chat smaller" : "Make the chat bigger"}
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
            title="Close the chat"
            aria-label="Close the chat"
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
                <span className={styles.sr}>Abdallah AI: </span>
                {WELCOME}
              </div>
            </div>
          </li>
          {messages.map((message, index) =>
            message.role === "user" ? (
              <li key={index} className={`${styles.row} ${styles.me}`}>
                <p className={styles.mine}>
                  <span className={styles.sr}>You: </span>
                  {message.content}
                </p>
              </li>
            ) : (
              <li key={index} className={`${styles.row} ${styles.bot}`}>
                <Face />
                <div className={styles.stack}>
                  <div className={styles.bubble}>
                    <span className={styles.sr}>Abdallah AI: </span>
                    <ReactMarkdown remarkPlugins={[remarkGfm]} components={markdown}>
                      {message.content}
                    </ReactMarkdown>
                  </div>
                  <Places markdown={message.content} onGo={go} />
                </div>
              </li>
            ),
          )}
          {waiting && (
            <li className={`${styles.row} ${styles.bot}`}>
              <Face />
              <div className={`${styles.bubble} ${styles.typing}`} role="status" aria-label="Abdallah AI is typing">
                <i />
                <i />
                <i />
              </div>
            </li>
          )}
        </ol>

        {error && (
          <div className={styles.fault} role="alert">
            <b>That didn’t go through</b>
            <p>{error}</p>
            <button type="button" onClick={() => void send(failedQuestion, true)}>
              Try again
            </button>
          </div>
        )}

        {messages.length === 0 && (
          <div className={styles.starters}>
            <p>Not sure where to start?</p>
            <div>
              {STARTERS.map((prompt) => (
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
            placeholder="Ask anything about Abdallah…"
            aria-label="Your question for Abdallah AI"
          />
          <button type="submit" disabled={!input.trim() || loading} aria-label="Send">
            <ArrowUp size={18} aria-hidden="true" />
          </button>
        </div>
        <p className={styles.hint}>
          <span>Enter to send · Shift + Enter for a new line</span>
          <span>Answers are AI-generated</span>
        </p>
      </form>
    </aside>
  );
}

export function InterviewChat() {
  return (
    <ChatErrorBoundary>
      <InterviewChatContent />
    </ChatErrorBoundary>
  );
}
