import { Component, useCallback, useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import type { ErrorInfo, FormEvent, KeyboardEvent, ReactNode } from "react";
import { AlertCircle, ArrowUp, Check, RotateCcw, SlidersHorizontal, X } from "lucide-react";
import ReactMarkdown from "react-markdown";
import type { Components } from "react-markdown";
import remarkGfm from "remark-gfm";
import chat from "../interview-chat/interview-chat.module.css";
import styles from "./maze-chat.module.css";

/**
 * The guide beside “The Invisible Maze” (src/pages/articles/invisible-maze.astro). It looks like the portfolio's chat
 * and reuses its styles, but it talks to /api/maze-chat and to the maze itself: the maze (an iframe on the same site)
 * reports what the reader sees, which goes with every question, and applies the changes the guide makes. A knob change
 * is only proposed at first; it is applied once the reader confirms it in the chat. On a laptop the reader can put the
 * guide away to give the maze the whole width, and bring it back from the article's bar with the conversation intact.
 */

type Change = { knobs: Record<string, unknown>; step: string | null; run: boolean; summary: string };
type Outcome = { ok: boolean; text: string; kind: "apply" | "goto" };
type Message = {
  role: "user" | "assistant";
  content: string;
  proposal?: Change;
  /** waiting: the next question may confirm it. applied / dropped: settled. */
  proposalState?: "waiting" | "applied" | "dropped";
  outcome?: Outcome;
};
type PageState = { view?: string; step?: { index: number; of: number; id: string; name: string } } & Record<string, unknown>;
type Applied = { ok: boolean; summary?: string; error?: string };
type StreamEvent =
  | { type: "delta"; delta: string }
  | { type: "proposal"; change: Change }
  | { type: "action"; kind: "apply" | "goto"; change: Change }
  | { type: "error"; error?: string }
  | { type: "done" };

const LOG_PREFIX = "[MazeGuide]";
const log = (event: string, details?: Record<string, unknown>) => console.info(`${LOG_PREFIX} ${event} ${details ? JSON.stringify(details) : ""}`);
const logError = (event: string, details: Record<string, unknown>) => console.error(`${LOG_PREFIX} ${event} ${JSON.stringify(details)}`);

const T = {
  chat: "Chat with the maze guide",
  name: "Maze guide",
  waiting: "Waiting for the maze…",
  welcome:
    "Hi, I’m the maze guide. Ask me what you’re looking at, why a bet wins or loses, or about the ideas behind the maze. I can open a screen for you, and change the knobs once you say yes.",
  startHere: "Not sure where to start?",
  starters: ["What am I looking at?", "What’s the big idea behind this maze?", "Why is security the exception?", "Set my bets like a Fortress team"],
  newChat: "New chat",
  close: "Close the chat",
  open: "Ask the guide",
  placeholder: "Ask about the maze…",
  inputLabel: "Your question for the maze guide",
  send: "Send",
  keys: "Enter to send · Shift + Enter for a new line",
  disclaimer: "Answers are AI-generated",
  assistant: "Maze guide: ",
  you: "You: ",
  typing: "The maze guide is typing",
  proposed: "Proposed change",
  confirm: "Reply “yes” to apply it.",
  applied: "Applied",
  dropped: "Not applied",
  failed: "That didn’t go through",
  retry: "Try again",
  crashed: "The chat hit a browser error",
  crashDetails: "Details are in the developer console under",
  reload: "Reload the page",
  errors: {
    timeout: "The guide timed out. Please try again.",
    unavailable: "The maze guide is temporarily unavailable.",
    invalid: "The guide returned an invalid response.",
    empty: "The guide returned an empty response.",
    generic: "Something went wrong. Please try again.",
  },
};

// Matches the portfolio chat's breakpoint: below it the chat is a bar along the bottom that opens into a sheet.
const PHONE = "(max-width: 860px)";
const isPhone = () => window.matchMedia(PHONE).matches;
const FRAME_ID = "maze-frame";
const PANEL_ID = "maze-guide";
/** The spot in the article's bar for the button that brings the guide back (src/pages/articles/invisible-maze.astro). */
const REOPEN_SLOT_ID = "maze-guide-reopen";

/** Where the reader is, in a few words: shown under the guide's name, so the reader knows it can see. */
function placeOf(state: PageState | null): string {
  const step = state?.step;
  if (!step) return T.waiting;
  return step.id === "run" ? "Sees: Your maze" : `Sees: Step ${step.index} of ${step.of} · ${step.name}`;
}

/** What happened on the page after an answer, appended in brackets so the model knows on the next turn. */
function forModel(message: Message): string {
  if (message.role === "user") return message.content;
  const notes: string[] = [];
  if (message.proposal) {
    const state = message.proposalState === "applied" ? "proposed, then applied" : message.proposalState === "dropped" ? "proposed, not applied" : "proposed, waiting for the reader";
    notes.push(`[Change ${state}: ${message.proposal.summary}]`);
  }
  if (message.outcome) notes.push(message.outcome.ok ? `[${message.outcome.kind === "goto" ? "Opened" : "Applied"} on the page: ${message.outcome.text}]` : `[The page could not do it: ${message.outcome.text}]`);
  return [message.content.trim(), ...notes].filter(Boolean).join("\n\n") || "[No text]";
}

function Face({ className = "" }: { className?: string | undefined }) {
  return (
    <span className={`${chat.face} ${className}`} aria-hidden="true">
      M
    </span>
  );
}

function ProposalCard({ change, state }: { change: Change; state: Message["proposalState"] }) {
  return (
    <div className={`${styles.card} ${state === "applied" ? styles.done : state === "dropped" ? styles.off : ""}`}>
      <p className={styles.cardHead}>
        <SlidersHorizontal size={14} aria-hidden="true" />
        <span>{T.proposed}</span>
      </p>
      <p className={styles.cardBody}>{change.summary}</p>
      <p className={styles.cardFoot}>
        {state === "applied" ? (
          <>
            <Check size={14} aria-hidden="true" /> {T.applied}
          </>
        ) : state === "dropped" ? (
          T.dropped
        ) : (
          T.confirm
        )}
      </p>
    </div>
  );
}

function OutcomeChip({ outcome }: { outcome: Outcome }) {
  return (
    <p className={`${styles.outcome} ${outcome.ok ? "" : styles.bad}`} role="status">
      {outcome.ok ? <Check size={14} aria-hidden="true" /> : <AlertCircle size={14} aria-hidden="true" />}
      <span>{outcome.text}</span>
    </p>
  );
}

class ChatErrorBoundary extends Component<{ children: ReactNode }, { error: Error | null }> {
  override state = { error: null as Error | null };
  static getDerivedStateFromError(error: Error) {
    return { error };
  }
  override componentDidCatch(error: Error, info: ErrorInfo) {
    logError("React render failure", { name: error.name, message: error.message, componentStack: info.componentStack });
  }
  override render() {
    return this.state.error ? (
      <aside className={chat.chat} aria-label={T.chat}>
        <div className={chat.fault} role="alert">
          <b>{T.crashed}</b>
          <p>
            {T.crashDetails} <code>{LOG_PREFIX}</code>.
          </p>
          <button type="button" onClick={() => window.location.reload()}>
            {T.reload}
          </button>
        </div>
      </aside>
    ) : (
      this.props.children
    );
  }
}

function MazeChatContent() {
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [failedQuestion, setFailedQuestion] = useState("");
  const [where, setWhere] = useState(T.waiting);
  const pageRef = useRef<PageState | null>(null);
  const waiters = useRef(new Map<string, (result: Applied) => void>());
  const logRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);
  const followLog = useRef(true);
  /** Laptops only: the reader put the guide away. It stays mounted, so the conversation and the maze link carry on. */
  const [collapsed, setCollapsed] = useState(false);
  const [reopenSlot, setReopenSlot] = useState<HTMLElement | null>(null);
  const reopenRef = useRef<HTMLButtonElement>(null);
  const toggled = useRef(false);

  /** On a phone the chat is a bar that opens into a full sheet; on a laptop it sits beside the maze until put away. */
  const setOpen = useCallback((open: boolean) => {
    document.documentElement.dataset["chat"] = open ? "open" : "idle";
  }, []);

  // The maze reports what the reader sees, and answers each change with what it did.
  useEffect(() => {
    const frame = document.getElementById(FRAME_ID) as HTMLIFrameElement | null;
    const onMessage = (event: MessageEvent) => {
      if (!frame || event.source !== frame.contentWindow || event.origin !== window.location.origin) return;
      const data = event.data;
      if (!data || data.source !== "invisible-maze") return;
      if (data.type === "state" && data.state && typeof data.state === "object") {
        pageRef.current = data.state as PageState;
        setWhere(placeOf(pageRef.current));
      } else if (data.type === "applied" && typeof data.id === "string") {
        const done = waiters.current.get(data.id);
        if (done) {
          waiters.current.delete(data.id);
          done(data.result && typeof data.result === "object" ? (data.result as Applied) : { ok: false, error: "The maze sent no result." });
        }
      }
    };
    const hello = () => frame?.contentWindow?.postMessage({ source: "maze-chat", type: "hello" }, window.location.origin);
    window.addEventListener("message", onMessage);
    frame?.addEventListener("load", hello);
    hello();
    setOpen(false);
    return () => {
      window.removeEventListener("message", onMessage);
      frame?.removeEventListener("load", hello);
    };
  }, [setOpen]);

  useEffect(() => setReopenSlot(document.getElementById(REOPEN_SLOT_ID)), []);

  // Focus follows the reader: to the button that brings the guide back, then to the question box once it's back.
  useEffect(() => {
    if (!toggled.current) return;
    if (collapsed) reopenRef.current?.focus();
    else inputRef.current?.focus();
  }, [collapsed]);

  // Also when the guide comes back: an answer that landed while it was put away couldn't scroll a hidden log.
  useEffect(() => {
    const element = logRef.current;
    if (element && followLog.current) element.scrollTop = element.scrollHeight;
  }, [messages, loading, error, collapsed]);

  useEffect(() => {
    const element = inputRef.current;
    if (!element) return;
    element.style.height = "";
    if (input) element.style.height = `${Math.min(element.scrollHeight, 160)}px`;
  }, [input]);

  /** Asks the maze to make a change and waits for its answer. */
  function onPage(change: Change): Promise<Applied> {
    const frame = document.getElementById(FRAME_ID) as HTMLIFrameElement | null;
    const target = frame?.contentWindow;
    if (!target) return Promise.resolve({ ok: false, error: "The maze isn’t loaded yet." });
    const id = typeof crypto.randomUUID === "function" ? crypto.randomUUID() : `${Date.now()}-${Math.random()}`;
    return new Promise((resolve) => {
      const timer = window.setTimeout(() => {
        waiters.current.delete(id);
        resolve({ ok: false, error: "The maze didn’t answer." });
      }, 5000);
      waiters.current.set(id, (result) => {
        window.clearTimeout(timer);
        resolve(result);
      });
      target.postMessage({ source: "maze-chat", type: "apply", id, change: { knobs: change.knobs, step: change.step, run: change.run } }, window.location.origin);
    });
  }

  async function send(question = input, retrying = false) {
    const content = question.trim();
    if (!content || loading) return;
    const startedAt = performance.now();
    const base = retrying && messages.at(-1)?.role === "user" ? messages.slice(0, -1) : messages;
    // A proposal lives for one turn: this question may confirm it, and after the answer it's settled either way.
    const lastAnswer = [...base].reverse().find((message) => message.role === "assistant");
    const pending = lastAnswer?.proposalState === "waiting" ? lastAnswer.proposal : undefined;
    const next: Message[] = [...base, { role: "user", content }];
    followLog.current = true;
    setOpen(true);
    setMessages(next);
    setInput("");
    setError("");
    setFailedQuestion("");
    setLoading(true);
    let answer: Message = { role: "assistant", content: "" };
    let applied = false;
    const settle = (list: Message[]) =>
      list.map((message) => (message === lastAnswer && pending ? { ...message, proposalState: applied ? ("applied" as const) : ("dropped" as const) } : message));
    const show = () => setMessages([...settle(next), answer]);
    try {
      const response = await fetch("/api/maze-chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ messages: next.map((message) => ({ role: message.role, content: forModel(message) })), page: pageRef.current, pending }),
      });
      const requestId = response.headers.get("x-request-id");
      if (!response.ok) {
        const data = await response.json().catch(() => ({}));
        throw new Error(response.status === 504 ? T.errors.timeout : (typeof data.error === "string" && data.error) || T.errors.unavailable);
      }
      if (!response.body) throw new Error(T.errors.invalid);
      const reader = response.body.getReader();
      const decoder = new TextDecoder();
      let buffer = "";
      let acted = false;
      while (true) {
        const { done, value } = await reader.read();
        buffer += decoder.decode(value, { stream: !done });
        const lines = buffer.split("\n");
        buffer = done ? "" : lines.pop() || "";
        for (const line of lines) {
          if (!line.trim()) continue;
          const event = JSON.parse(line) as StreamEvent;
          if (event.type === "error") throw new Error(event.error || T.errors.unavailable);
          if (event.type === "delta" && event.delta) {
            answer = { ...answer, content: answer.content + event.delta };
            show();
          } else if (event.type === "proposal") {
            answer = { ...answer, proposal: event.change, proposalState: "waiting" };
            show();
          } else if (event.type === "action") {
            const result = await onPage(event.change);
            if (event.kind === "apply" && result.ok) applied = true;
            acted = acted || result.ok;
            answer = { ...answer, outcome: { ok: result.ok, kind: event.kind, text: result.ok ? result.summary || event.change.summary : result.error || T.errors.generic } };
            show();
            log("Changed the page", { kind: event.kind, ok: result.ok });
          }
        }
        if (done) break;
      }
      if (!answer.content.trim() && !answer.proposal && !answer.outcome) throw new Error(T.errors.empty);
      show();
      // On a phone, a change made on the page is worth seeing: give the maze the screen back.
      if (acted && isPhone()) window.setTimeout(() => setOpen(false), 900);
      log("Answer completed", { requestId, outputLength: answer.content.length, durationMs: Math.round(performance.now() - startedAt) });
    } catch (cause) {
      const message = cause instanceof Error ? cause.message : T.errors.generic;
      logError("Question failed", { message, durationMs: Math.round(performance.now() - startedAt) });
      setMessages(settle(next));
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

  /** On a phone this folds the sheet back into the bar; on a laptop it puts the guide away. */
  function close() {
    inputRef.current?.blur();
    if (isPhone()) {
      setOpen(false);
      return;
    }
    toggled.current = true;
    setCollapsed(true);
  }

  function reopen() {
    toggled.current = true;
    setCollapsed(false);
  }

  function onComposerKeyDown(event: KeyboardEvent<HTMLTextAreaElement>) {
    if (event.key === "Enter" && !event.shiftKey && !event.nativeEvent.isComposing) {
      event.preventDefault();
      void send();
    }
  }

  const markdown: Components = {
    a: ({ href, children }) => (
      <a href={href} target="_blank" rel="noreferrer">
        {children}
      </a>
    ),
  };
  const waiting = loading && messages.at(-1)?.role === "user";

  return (
    <>
      <aside
        id={PANEL_ID}
        className={`${chat.chat} ${styles.panel} ${collapsed ? styles.collapsed : toggled.current ? styles.back : ""}`}
        aria-label={T.chat}
        onKeyDown={(event) => {
          if (event.key === "Escape" && isPhone()) close();
        }}
      >
        <header className={chat.top}>
          <Face className={chat.big} />
          <div className={chat.who}>
            <h2 className={chat.title}>{T.name}</h2>
            <p className={chat.status} aria-live="polite">
              {where}
            </p>
          </div>
          <div className={chat.tools}>
            {messages.length > 0 && (
              <button type="button" className={chat.icon} onClick={reset} title={T.newChat} aria-label={T.newChat}>
                <RotateCcw size={17} aria-hidden="true" />
              </button>
            )}
            <button type="button" className={chat.icon} title={T.close} aria-label={T.close} aria-controls={PANEL_ID} onClick={close}>
              <X size={20} aria-hidden="true" />
            </button>
          </div>
        </header>

        <div
          ref={logRef}
          className={chat.log}
          onScroll={() => {
            const element = logRef.current;
            if (element) followLog.current = element.scrollHeight - element.scrollTop - element.clientHeight < 60;
          }}
        >
          <ol className={chat.thread} aria-live="polite" aria-busy={loading}>
            <li className={`${chat.row} ${chat.bot}`}>
              <Face />
              <div className={chat.stack}>
                <div className={chat.bubble}>
                  <span className={chat.sr}>{T.assistant}</span>
                  {T.welcome}
                </div>
              </div>
            </li>
            {messages.map((message, index) =>
              message.role === "user" ? (
                <li key={index} className={`${chat.row} ${chat.me}`}>
                  <p className={chat.mine}>
                    <span className={chat.sr}>{T.you}</span>
                    {message.content}
                  </p>
                </li>
              ) : (
                <li key={index} className={`${chat.row} ${chat.bot}`}>
                  <Face />
                  <div className={chat.stack}>
                    {message.content.trim() && (
                      <div className={chat.bubble}>
                        <span className={chat.sr}>{T.assistant}</span>
                        <ReactMarkdown remarkPlugins={[remarkGfm]} components={markdown}>
                          {message.content}
                        </ReactMarkdown>
                      </div>
                    )}
                    {message.proposal && <ProposalCard change={message.proposal} state={message.proposalState} />}
                    {message.outcome && <OutcomeChip outcome={message.outcome} />}
                  </div>
                </li>
              ),
            )}
            {waiting && (
              <li className={`${chat.row} ${chat.bot}`}>
                <Face />
                <div className={`${chat.bubble} ${chat.typing}`} role="status" aria-label={T.typing}>
                  <i />
                  <i />
                  <i />
                </div>
              </li>
            )}
          </ol>

          {error && (
            <div className={chat.fault} role="alert">
              <b>{T.failed}</b>
              <p>{error}</p>
              <button type="button" onClick={() => void send(failedQuestion, true)}>
                {T.retry}
              </button>
            </div>
          )}

          {messages.length === 0 && (
            <div className={chat.starters}>
              <p>{T.startHere}</p>
              <div>
                {T.starters.map((prompt) => (
                  <button type="button" key={prompt} onClick={() => void send(prompt)}>
                    {prompt}
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>

        <form
          className={chat.composer}
          onSubmit={(event: FormEvent) => {
            event.preventDefault();
            void send();
          }}
        >
          <Face className={chat.barFace} />
          <div className={chat.field}>
            <textarea
              ref={inputRef}
              value={input}
              onChange={(event) => setInput(event.target.value)}
              onFocus={() => setOpen(true)}
              onKeyDown={onComposerKeyDown}
              rows={1}
              placeholder={T.placeholder}
              aria-label={T.inputLabel}
            />
            <button type="submit" disabled={!input.trim() || loading} aria-label={T.send}>
              <ArrowUp size={18} aria-hidden="true" />
            </button>
          </div>
          <p className={chat.hint}>
            <span>{T.keys}</span>
            <span>{T.disclaimer}</span>
          </p>
        </form>
      </aside>
      {collapsed &&
        reopenSlot &&
        createPortal(
          <button ref={reopenRef} type="button" className={styles.reopen} aria-controls={PANEL_ID} aria-expanded={false} onClick={reopen}>
            <span className={styles.reopenFace} aria-hidden="true">
              M
            </span>
            {T.open}
          </button>,
          reopenSlot,
        )}
    </>
  );
}

export function MazeChat() {
  return (
    <ChatErrorBoundary>
      <MazeChatContent />
    </ChatErrorBoundary>
  );
}
