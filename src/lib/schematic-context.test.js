import assert from "node:assert/strict";
import test from "node:test";

import { NEEDS, ROLES, SCHEMATIC_HTML } from "./schematic-content.js";
import { SCHEMATIC_CONTEXT, buildSchematicContext, parseMarkup, schematicAnchors } from "./schematic-context.js";
import { INTERVIEWER_SYSTEM_PROMPT } from "./interviewer-system-prompt.js";

test("renders the schematic as plain text, without markup", () => {
  assert.doesNotMatch(SCHEMATIC_CONTEXT, /<\/?[a-z][^>]*>/i);
  assert.doesNotMatch(SCHEMATIC_CONTEXT, /&[a-z]+;/i);
  assert.match(SCHEMATIC_CONTEXT, /^# Abdallah/);
});

test("keeps every case, employer and need linkable by its anchor", () => {
  const anchors = schematicAnchors();
  for (const role of ROLES) assert.ok(anchors.includes(role.a), `role anchor ${role.a}`);
  for (const need of NEEDS) assert.ok(anchors.includes(need.id), `need anchor ${need.id}`);
  for (const anchor of anchors) assert.ok(SCHEMATIC_CONTEXT.includes(`{#${anchor}}`), `heading anchor {#${anchor}}`);
  assert.ok(anchors.includes("s-agent") && anchors.includes("s-tracing"));
});

test("keeps each figure with the mark that says how it is known", () => {
  assert.match(SCHEMATIC_CONTEXT, /\*\*€ millions a day\*\*: potential value of finishing them sooner \[estimate\]/);
  assert.match(SCHEMATIC_CONTEXT, /\*\*100 \/ 100\*\*: Alethio was correct every time.*\[blind test\]/);
  assert.match(SCHEMATIC_CONTEXT, /\[measured, not a controlled test\]/);
  assert.match(SCHEMATIC_CONTEXT, /OpenShift, as required: \*\*3–4 weeks\*\* \[actual\]/);
  assert.match(SCHEMATIC_CONTEXT, /\[my assessment\]/);
});

test("includes the board: each need lists the proof from every role it is wired to", () => {
  for (const need of NEEDS) {
    for (const [roleId, proofs] of Object.entries(need.p)) {
      const role = ROLES.find((item) => item.id === roleId);
      for (const [title] of proofs) assert.ok(SCHEMATIC_CONTEXT.includes(`- ${role.t}, “${title}”`), `${need.id}: ${title}`);
    }
  }
});

test("reads diagrams as text: flows, blocked paths and before/after", () => {
  assert.match(SCHEMATIC_CONTEXT, /Flow: User —asks in chat→ Shared agent library/);
  assert.match(SCHEMATIC_CONTEXT, /Blocked path: no free writing/);
  assert.match(SCHEMATIC_CONTEXT, /Side path: Dead-letter queue \(on processing failure\)/);
  assert.match(SCHEMATIC_CONTEXT, /- Advice before: A precise electrical measurement/);
});

test("leaves the phone number out of the agent's context", () => {
  assert.match(SCHEMATIC_HTML, /tel:\+33/);
  assert.doesNotMatch(SCHEMATIC_CONTEXT, /tel:|07 69|\+33/);
});

test("parses attributes and entities", () => {
  const root = parseMarkup(`<p class="a b" data-x='1 > 0'>Tom &amp; Jerry&#39;s</p>`);
  const [paragraph] = root.children;
  assert.equal(paragraph.attributes.class, "a b");
  assert.equal(paragraph.attributes["data-x"], "1 > 0");
  assert.equal(paragraph.children[0], "Tom & Jerry's");
  assert.match(buildSchematicContext(`<header><h1>Name</h1></header>`), /^# Name/);
});

test("puts the schematic in the system prompt as the source of truth", () => {
  assert.ok(INTERVIEWER_SYSTEM_PROMPT.includes(SCHEMATIC_CONTEXT));
  assert.match(INTERVIEWER_SYSTEM_PROMPT, /SOURCE OF TRUTH — THE PORTFOLIO PAGE WINS/);
  assert.match(INTERVIEWER_SYSTEM_PROMPT, /follow the page and do not repeat the conflicting version/);
  assert.match(INTERVIEWER_SYSTEM_PROMPT, /Never present an estimate or an assessment as a measurement/);
  const pageFirst = INTERVIEWER_SYSTEM_PROMPT.indexOf("The page's cases come before everything below");
  const frameworks = INTERVIEWER_SYSTEM_PROMPT.indexOf("First, prioritize substantive contributions to major, widely used frameworks");
  assert.ok(pageFirst >= 0 && pageFirst < frameworks, "the page ranks above repository evidence");
});

test("writes for visitors who have not read the page, and guides them through it", () => {
  assert.match(INTERVIEWER_SYSTEM_PROMPT, /Assume the visitor has read nothing yet/);
  assert.match(INTERVIEWER_SYSTEM_PROMPT, /say in a few words what it is/);
  assert.match(INTERVIEWER_SYSTEM_PROMPT, /The page scrolls to your first link on its own/);
  assert.match(INTERVIEWER_SYSTEM_PROMPT, /Include at least one link in every answer about his work/);
  assert.match(SCHEMATIC_CONTEXT, /## What are you hiring for\? Hiring needs and the work that proves them/);
});

test("keeps the schematic metaphor out of what the agent says", () => {
  assert.match(INTERVIEWER_SYSTEM_PROMPT, /Never call the page a schematic, drawing, diagram or board/);
  // Outside the page's own text, "schematic" may only appear in the rules that forbid it.
  const instructions = INTERVIEWER_SYSTEM_PROMPT.replace(/<portfolio_page>[\s\S]*<\/portfolio_page>/, "");
  for (const line of instructions.split("\n").filter((row) => /schematic/i.test(row))) {
    assert.match(line, /Never call the page a schematic|wiring-diagram metaphor/, line);
  }
});

test("drops CV claims that the schematic contradicts", () => {
  const cv = INTERVIEWER_SYSTEM_PROMPT.slice(INTERVIEWER_SYSTEM_PROMPT.indexOf("CV BACKGROUND"), INTERVIEWER_SYSTEM_PROMPT.indexOf("# Abdallah's Engineering Principles"));
  assert.ok(cv.length > 0);
  assert.doesNotMatch(cv, /8\+ years/, "experience is counted from production code in 2019");
  assert.doesNotMatch(cv, /2,000 users/, "Sanofi adoption is 23 to 3,000 active users");
  assert.doesNotMatch(cv, /Okta|pgvector|agentic-AI infrastructure/, "ENGIE was a role that needed a junior frontend developer");
  assert.doesNotMatch(cv, /led frontend architecture/, "Citron's lead role spanned frontend and backend");
  assert.doesNotMatch(cv, /Aug 2018|Embedded IoT Devices Engineer/, "embedded was two years across several assignments");
  assert.match(cv, /tech lead of 23 developers across frontend and backend/);
  assert.match(cv, /23 to 3,000 active users within a month/);
});

test("tells the agent to link answers to the parts of the page they draw on", () => {
  assert.match(INTERVIEWER_SYSTEM_PROMPT, /\[the shared agent he built at Sanofi\]\(#s-agent\)/);
  assert.match(INTERVIEWER_SYSTEM_PROMPT, /never invent one/);
});
