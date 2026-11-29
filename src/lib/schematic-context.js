// Turns the career schematic into the text the chat agent reads as its source of truth.
// It renders the same markup and board data the page shows, so the agent always knows
// what the page says. Anchors are kept ({#s-agent}, {#evals}) so answers can link back
// to the drawing.
import { ENCLOSURES, NEED_GROUPS, NEEDS, ROLES, SCHEMATIC_HTML } from "./schematic-content.js";

const VOID_TAGS = new Set(["area", "base", "br", "col", "embed", "hr", "img", "input", "link", "meta", "source", "track", "wbr"]);
const NAMED_ENTITIES = { amp: "&", lt: "<", gt: ">", quot: '"', apos: "'", nbsp: " " };
// Parts of the drawing that are only graphics (bars, axes, lanes, blocks), that are
// empty until the board script runs, or that the board data below already covers.
const SKIPPED_CLASSES = ["bb", "track", "fill", "blk", "seg", "dt", "ax", "tk", "lgrid", "sr", "ln"];
const BLOCK_TAGS = new Set(["header", "footer", "main", "section", "article", "div", "p", "figure", "figcaption", "ul", "ol", "dl", "dt", "dd", "h1", "h2", "h3", "h4"]);

function decodeEntities(text) {
  return text.replace(/&(#x[0-9a-f]+|#[0-9]+|[a-z]+);/gi, (entity, code) => {
    if (code[0] !== "#") return NAMED_ENTITIES[code.toLowerCase()] ?? entity;
    return String.fromCodePoint(code[1].toLowerCase() === "x" ? parseInt(code.slice(2), 16) : parseInt(code.slice(1), 10));
  });
}

function parseAttributes(source) {
  const attributes = {};
  for (const [, name, double, single, bare] of source.matchAll(/([^\s=/>]+)(?:\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s>]+)))?/g)) {
    attributes[name.toLowerCase()] = decodeEntities(double ?? single ?? bare ?? "");
  }
  return attributes;
}

/** Parses the schematic's well-formed markup into a light element tree. */
export function parseMarkup(html) {
  const root = { tag: "#root", attributes: {}, children: [], parent: null };
  let current = root;
  const tokens = /(<!--[\s\S]*?-->)|<(\/?)([a-zA-Z][\w-]*)((?:[^>"']|"[^"]*"|'[^']*')*)>|([^<]+)/g;
  for (const [, comment, closing, tag, attributeSource, text] of html.matchAll(tokens)) {
    if (comment) continue;
    if (text !== undefined) {
      current.children.push(decodeEntities(text));
      continue;
    }
    const name = tag.toLowerCase();
    if (closing) {
      let open = current;
      while (open !== root && open.tag !== name) open = open.parent;
      if (open !== root) current = open.parent;
      continue;
    }
    const selfClosing = /\/\s*$/.test(attributeSource);
    const element = { tag: name, attributes: parseAttributes(attributeSource.replace(/\/\s*$/, "")), children: [], parent: current };
    current.children.push(element);
    if (!VOID_TAGS.has(name) && !selfClosing) current = element;
  }
  return root;
}

const classesOf = (node) => new Set((node.attributes.class || "").split(/\s+/).filter(Boolean));
const textOf = (node) => (typeof node === "string" ? node : node.children.map(textOf).join(""));
const squash = (text) => text.replace(/\s+/g, " ").trim();
const stripTags = (html) => squash(decodeEntities(html.replace(/<[^>]*>/g, "")));
const anchorSuffix = (anchor) => (anchor ? ` {#${anchor}}` : "");
const childByClass = (node, name) => node.children.find((child) => typeof child !== "string" && classesOf(child).has(name));

function renderNode(node, context) {
  if (typeof node === "string") return node;
  const { tag, attributes } = node;
  const classes = classesOf(node);
  if (tag === "svg" || tag === "script" || tag === "style") return "";
  if (SKIPPED_CLASSES.some((name) => classes.has(name))) return "";

  const childContext = attributes.id ? { ...context, anchor: attributes.id } : context;
  const inner = () => node.children.map((child) => renderNode(child, childContext)).join("");
  const line = (text) => `\n${squash(text)}\n`;

  if (classes.has("chain")) {
    const steps = node.children.filter((child) => typeof child !== "string").map((item) => {
      const box = childByClass(item, "node");
      const edge = childByClass(item, "edge");
      return squash(box ? textOf(box) : "") + (edge ? ` —${squash(textOf(edge))}→ ` : "");
    });
    return line(`Flow: ${steps.join("")}`);
  }
  if (classes.has("noway")) return line(`Blocked path: ${textOf(node)}`);
  if (classes.has("dlq")) return line(`Side path: ${inner()}`);
  if (classes.has("ct")) {
    const links = node.children.filter((child) => typeof child !== "string" && child.tag === "a").map((link) => renderNode(link, childContext)).filter(Boolean);
    return line(`Contact links on the page: ${links.join(", ")}`);
  }
  if (classes.has("tag")) return ` [${squash(textOf(node))}] `;
  if (classes.has("fv") || classes.has("big")) return `**${squash(inner())}**: `;
  if (classes.has("rl") || classes.has("dl") || classes.has("bal")) return `${squash(inner())}: `;
  if (classes.has("rv")) return `**${squash(inner())}**`;
  if (classes.has("fh")) {
    const title = squash(inner());
    return line(/[.!?]$/.test(title) ? title : `${title}:`);
  }
  // Period dividers inside an employer, e.g. Padoa's freelance return and its earlier full-time years.
  if (classes.has("sub")) return `\n\nPeriod: ${squash(inner())}\n\n`;
  // Rows of figures, bars and before/after boxes read best as list items.
  const parentClasses = node.parent ? classesOf(node.parent) : new Set();
  if (classes.has("row") || classes.has("dr") || (tag === "div" && ["figrow", "tm", "ba"].some((name) => parentClasses.has(name))) || (tag === "div" && node.parent?.tag === "dl")) {
    return line(`- ${inner()}`);
  }

  switch (tag) {
    case "h1":
      return `\n\n# ${squash(inner())}\n\n`;
    case "h2":
      return `\n\n## ${squash(inner())}${anchorSuffix(context.anchor)}\n\n`;
    case "h3":
      // Case titles sit directly in their article; other h3s are labels inside a case.
      return node.parent?.tag === "article" ? `\n\n### ${squash(inner())}${anchorSuffix(context.anchor)}\n\n` : line(`**${inner()}**`);
    case "li": {
      const siblings = node.parent.children.filter((child) => typeof child !== "string" && child.tag === "li");
      return line(`${node.parent.tag === "ol" ? `${siblings.indexOf(node) + 1}.` : "-"} ${inner()}`);
    }
    case "dt":
      return `${squash(inner())}: `;
    case "dd":
      return squash(inner());
    case "b":
    case "strong": {
      const text = squash(inner());
      return text ? `**${text}**` : "";
    }
    case "small":
      return ` (${squash(inner())})`;
    case "a": {
      const href = attributes.href || "";
      if (href === "#top" || href.startsWith("tel:")) return "";
      const text = squash(inner());
      return href.startsWith("#") ? text : `[${text}](${href})`;
    }
    case "figure": {
      const summary = attributes["aria-label"];
      return `\n${inner()}\n${summary ? `(Figure summary: ${summary}.)\n` : ""}`;
    }
    default:
      return BLOCK_TAGS.has(tag) ? `\n${inner()}\n` : inner();
  }
}

function tidy(text) {
  const isItem = (row = "") => /^(?:- |\d+\. )/.test(row);
  const rows = text
    .split("\n")
    .map((row) => row.replace(/[ \t]+/g, " ").replace(/ ([.,:;])/g, "$1").trim())
    .join("\n")
    .replace(/\n{3,}/g, "\n\n")
    .trim()
    .split("\n");
  // Keep consecutive list items together instead of one blank line apart.
  return rows.filter((row, index) => row !== "" || !(isItem(rows[index - 1]) && isItem(rows[index + 1]))).join("\n");
}

function renderBoard() {
  const lines = [
    "## What are you hiring for? Hiring needs and the work that proves them",
    "",
    "Near the top of the page, under “What are you hiring for?”, the visitor picks a hiring need; the page then shows, for every role that has it, the work that proves it. Linking a need's anchor opens that need there.",
    "",
    "Roles listed beside the needs:",
  ];
  for (const [group, name, note] of ENCLOSURES) {
    lines.push(`${name} (${note}):`);
    for (const role of ROLES.filter((item) => item.g === group)) {
      lines.push(`- ${role.t}, ${role.y}: ${role.r}. ${stripTags(role.s)} Case file: #${role.a}`);
    }
  }
  NEED_GROUPS.forEach((groupName, index) => {
    lines.push("", `### Needs: ${groupName}`);
    for (const need of NEEDS.filter((item) => item.g === index)) {
      lines.push("", `#### ${need.n}${anchorSuffix(need.id)}`);
      for (const role of ROLES) {
        for (const [title, html, , label, anchor] of need.p[role.id] || []) {
          lines.push(`- ${role.t}, “${title}”: ${stripTags(html)}${label ? ` [${label}]` : ""} (case #${anchor})`);
        }
      }
    }
  });
  return lines.join("\n");
}

/** The schematic as text: title block, then the board, then the case files and the closing note. */
export function buildSchematicContext(html = SCHEMATIC_HTML) {
  const root = parseMarkup(html);
  const section = (tag) => root.children.find((child) => typeof child !== "string" && child.tag === tag);
  const render = (node) => (node ? tidy(renderNode(node, {})) : "");
  return [render(section("header")), renderBoard(), render(section("main")), render(section("footer"))].filter(Boolean).join("\n\n");
}

/** Every anchor an answer may link to: sections (employers, open source), case files and hiring needs. */
export function schematicAnchors(html = SCHEMATIC_HTML) {
  const sections = [...html.matchAll(/<section class="[^"]*\bco\b[^"]*" id="([^"]+)"/g)].map(([, id]) => id);
  const cases = [...html.matchAll(/<article\b[^>]*\bid="([^"]+)"/g)].map(([, id]) => id);
  return [...new Set([...sections, ...ROLES.map((role) => role.a), ...cases, ...NEEDS.map((need) => need.id)])];
}

export const SCHEMATIC_CONTEXT = buildSchematicContext();
