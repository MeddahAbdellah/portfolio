// What the maze guide's API (api/maze-chat.js) and its chat (src/components/maze-chat) agree on: the screens, the
// knobs it may set, the tools the model gets, and how a change is checked before it reaches the reader's page.

export const MAZE_STEPS = [
  ["maze0", "The maze"],
  ["premise", "The premise"],
  ["era", "AI"],
  ["arch", "Architecture"],
  ["cap", "Built for"],
  ["sec", "Security"],
  ["gen", "Generic"],
  ["kpi", "KPIs"],
  ["run", "Your maze"],
];
const STEP_IDS = MAZE_STEPS.map(([id]) => id);
const STEP_NAMES = Object.fromEntries(MAZE_STEPS);
export const BUILT_FOR = [10, 100, 1000, 10000, 100000, 1000000];
const SHARES = ["architecture", "security", "generic", "kpi"];

const capLabel = (n) => (n >= 1e6 ? `${n / 1e6}M` : n >= 1e3 ? `${n / 1e3}k` : String(n));
const pct = (x) => `${Math.round(x * 100)}%`;
const nullable = (schema) => ({ anyOf: [schema, { type: "null" }] });
const STEP_SCHEMA = {
  type: "string",
  enum: STEP_IDS,
  description: `The screen: ${MAZE_STEPS.map(([id, name]) => `${id} (${name})`).join(", ")}.`,
};

const CHANGE_SCHEMA = {
  type: "object",
  properties: {
    knobs: {
      type: "object",
      description: "Knobs to set. Null for every knob that stays as it is.",
      properties: {
        era: nullable({ type: "string", enum: ["ai", "pre"], description: "ai: with AI; pre: before AI." }),
        architecture: nullable({ type: "number", description: "0 to 1: how much the path is designed before and while it's built." }),
        builtFor: nullable({ type: "integer", enum: BUILT_FOR, description: "Concurrent users the path is built for." }),
        harden: nullable({ type: "boolean", description: "Harden as traffic grows." }),
        security: nullable({ type: "number", description: "0 to 1." }),
        generic: nullable({ type: "number", description: "0 to 1." }),
        kpi: nullable({ type: "number", description: "0 to 1." }),
      },
      required: ["era", "architecture", "builtFor", "harden", "security", "generic", "kpi"],
      additionalProperties: false,
    },
    step: nullable({ ...STEP_SCHEMA, description: `Also open this screen, or null to stay. ${STEP_SCHEMA.description}` }),
    run: { type: "boolean", description: "In Your maze, start the run once the change is made. On a story screen, replay its scene." },
    summary: { type: "string", description: "The change in a few words, in the reader's language, as you described it to them." },
  },
  required: ["knobs", "step", "run", "summary"],
  additionalProperties: false,
};

/** The tools the model gets. apply_change only exists while a proposal waits for the reader's answer. */
export function mazeTools(pending) {
  const tools = [
    {
      type: "function",
      name: "go_to_step",
      description: "Open a screen of the maze on the reader's page. Only when the reader asks to go there. Needs no confirmation.",
      parameters: { type: "object", properties: { step: STEP_SCHEMA }, required: ["step"], additionalProperties: false },
      strict: true,
    },
    {
      type: "function",
      name: "propose_change",
      description:
        "Propose a knob change on the reader's page. Nothing changes yet: the page shows the proposal and waits. In the same answer, say what will change and ask the reader to confirm.",
      parameters: CHANGE_SCHEMA,
      strict: true,
    },
  ];
  if (pending) {
    tools.push({
      type: "function",
      name: "apply_change",
      description: "Apply the change proposed in your previous answer, exactly as proposed. Only when the reader's latest message confirms it.",
      parameters: { type: "object", properties: {}, required: [], additionalProperties: false },
      strict: true,
    });
  }
  return tools;
}

/** A change as the page may apply it: known knobs in range, a known screen. Null when there is nothing valid. */
export function normalizeChange(value) {
  if (!value || typeof value !== "object") return null;
  const source = value.knobs && typeof value.knobs === "object" ? value.knobs : {};
  const knobs = {};
  if (source.era === "ai" || source.era === "pre") knobs.era = source.era;
  for (const name of SHARES) {
    const number = Number(source[name]);
    if (source[name] !== null && source[name] !== undefined && source[name] !== "" && Number.isFinite(number)) {
      knobs[name] = Math.min(1, Math.max(0, Math.round(number * 100) / 100));
    }
  }
  if (BUILT_FOR.includes(Number(source.builtFor))) knobs.builtFor = Number(source.builtFor);
  if (typeof source.harden === "boolean") knobs.harden = source.harden;
  const step = STEP_IDS.includes(value.step) ? value.step : null;
  const run = value.run === true;
  if (!Object.keys(knobs).length && !step && !run) return null;
  const summary = typeof value.summary === "string" && value.summary.trim() ? value.summary.trim().slice(0, 200) : describeChange({ knobs, step, run });
  return { knobs, step, run, summary };
}

/** The change in plain words, for the chat when the model gave none. */
export function describeChange({ knobs = {}, step = null, run = false }) {
  const parts = [];
  if (knobs.era) parts.push(knobs.era === "pre" ? "Before AI" : "With AI");
  if (knobs.architecture !== undefined) parts.push(`Architecture ${pct(knobs.architecture)}`);
  if (knobs.builtFor !== undefined || knobs.harden !== undefined) {
    const size = knobs.builtFor !== undefined ? `Built for ${capLabel(knobs.builtFor)}` : "Built for";
    parts.push(knobs.harden === undefined ? size : `${size}, ${knobs.harden ? "hardens" : "no hardening"}`);
  }
  if (knobs.security !== undefined) parts.push(`Security ${pct(knobs.security)}`);
  if (knobs.generic !== undefined) parts.push(`Generic ${pct(knobs.generic)}`);
  if (knobs.kpi !== undefined) parts.push(`KPIs ${pct(knobs.kpi)}`);
  if (step) parts.push(`open ${STEP_NAMES[step]}`);
  if (run) parts.push("run it");
  return parts.join(" · ");
}

/** The chat history: user and assistant turns with text, ending with the reader's question. */
export function validateMessages(value) {
  if (!Array.isArray(value) || !value.length || value.length > 60) return null;
  const messages = value.map((message) => ({
    role: message?.role,
    content: typeof message?.content === "string" ? message.content.trim().slice(0, 8000) : "",
  }));
  if (messages.some(({ role, content }) => !["user", "assistant"].includes(role) || !content)) return null;
  return messages[messages.length - 1].role === "user" ? messages : null;
}

/** The reader's page as the model reads it: the page's own report, capped in size. */
export function describePage(state) {
  if (!state || typeof state !== "object") return "Not available: the maze hasn't reported yet. Answer without assuming what's on screen.";
  const text = JSON.stringify(state, null, 1);
  return text.length > 14000 ? `${text.slice(0, 14000)}\n… (cut)` : text;
}
