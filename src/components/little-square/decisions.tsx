import { useState } from "react";
import { Check, X } from "lucide-react";
import styles from "./figures.module.css";
import { useWidth } from "./use-width";

/**
 * One engineer debugging one bug, walked twice: alone, and with someone to justify each move to. A move is worth what
 * the gut says plus how good it sounds out loud, and the slider shifts the weight from the first to the second. The
 * walk takes the better move at every fork, so where it turns comes from the weights, not from a script.
 */

type Move = { label: string; aloud: string; gut: number; sounds: number; to: string[] };
type End = { label: string; then: string; good: boolean };
type Box = { x: number; y: number; w: number; h: number };
type Point = [x: number, y: number];

const FIRST = ["prompt", "read"];
const MOVES: Record<string, Move> = {
  prompt: { label: "Tighten the prompt", aloud: "Nothing tells it to check its totals.", gut: 0.15, sounds: 0.85, to: ["check"] },
  read: { label: "Read a dozen runs", aloud: "I don’t know what I’m looking for yet.", gut: 0.9, sounds: 0.4, to: ["check", "tool"] },
  check: { label: "Add a double-check step", aloud: "A second pass will catch it.", gut: 0.35, sounds: 0.85, to: ["wrong"] },
  tool: { label: "Open the orders tool", aloud: "It’s a hunch. The model looks fine to me.", gut: 0.8, sounds: 0.35, to: ["limit", "callers"] },
  limit: { label: "Raise the 100-row limit", aloud: "There’s the bug. It’s a one-line fix.", gut: 0.5, sounds: 0.9, to: ["breaks"] },
  callers: { label: "See who else calls it", aloud: "I’ve found it, but I’m not touching it yet.", gut: 0.75, sounds: 0.35, to: ["fixed"] },
};
const ENDS: Record<string, End> = {
  wrong: { label: "Big customers still get the wrong total.", then: "The example passes.", good: false },
  breaks: { label: "The nightly export breaks.", then: "Totals are right.", good: false },
  fixed: { label: "Nothing else breaks.", then: "Totals are right.", good: true },
};
const WIRES: [from: string, to: string][] = [...FIRST.map((id): [string, string] => ["start", id]), ...Object.entries(MOVES).flatMap(([id, move]) => move.to.map((to): [string, string] => [id, to]))];

const worth = (id: string, justify: number) => {
  const move = MOVES[id];
  return move ? (1 - justify) * move.gut + justify * move.sounds : 0;
};
function walk(justify: number) {
  const path = ["start"];
  let options = FIRST;
  while (options.length) {
    const next = options.reduce((best, id) => (worth(id, justify) > worth(best, justify) ? id : best));
    path.push(next);
    options = MOVES[next]?.to ?? [];
  }
  return path;
}
const ALONE = walk(0);

/** Left to right with room for five columns; top to bottom on a phone, with the easy-to-explain moves on the left. */
function place(width: number): { wide: boolean; height: number; boxes: Record<string, Box> } {
  if (width >= 860) {
    const [start, end, lane, gap] = [104, 158, 34, 18];
    const h = width < 970 ? 146 : 132;
    const w = (width - start - end - 4 * lane) / 3;
    const at = (column: number, row: number): Box => ({ x: start + lane + column * (w + lane), y: row * (h + gap), w, h });
    const last = (row: number): Box => ({ x: width - end, y: row * (h + gap), w: end, h });
    return {
      wide: true,
      height: 3 * h + 2 * gap,
      boxes: { start: { x: 0, y: h + gap, w: start, h }, prompt: at(0, 0), read: at(0, 2), check: at(1, 0), tool: at(1, 2), limit: at(2, 1), callers: at(2, 2), wrong: last(0), breaks: last(1), fixed: last(2) },
    };
  }
  const [gutter, gap, lane, startH] = [14, 12, 30, 46];
  const [h, endH] = width < 330 ? [150, 156] : width < 540 ? [146, 138] : [112, 92];
  const w = (width - gutter - gap) / 2;
  const third = (width - 2 * gap) / 3;
  const row = (index: number) => startH + lane + index * (h + lane);
  const at = (column: number, index: number): Box => ({ x: gutter + column * (w + gap), y: row(index), w, h });
  const last = (index: number): Box => ({ x: index * (third + gap), y: row(3), w: third, h: endH });
  return {
    wide: false,
    height: row(3) + endH,
    boxes: { start: { x: gutter, y: 0, w: width - gutter, h: startH }, prompt: at(0, 0), read: at(1, 0), check: at(0, 1), tool: at(1, 1), limit: at(0, 2), callers: at(1, 2), wrong: last(0), breaks: last(1), fixed: last(2) },
  };
}

/** The corners of a wire between two boxes, running in the lane before the second one. */
function corners(from: string, to: string, boxes: Record<string, Box>, wide: boolean): Point[] {
  const a = boxes[from];
  const b = boxes[to];
  if (!a || !b) return [];
  if (wide) {
    const [y0, y1, turn] = [a.y + a.h / 2, b.y + b.h / 2, a.x + a.w + 17];
    return [[a.x + a.w, y0], [turn, y0], [turn, y1], [b.x, y1]];
  }
  const [x1, turn] = [b.x + b.w / 2, b.y - 15];
  // On a phone, the double-check step's ending is two rows down: its wire goes around, along the left edge.
  if (from === "check") return [[a.x, a.y + a.h / 2], [6, a.y + a.h / 2], [6, turn], [x1, turn], [x1, b.y]];
  const x0 = from === "start" ? x1 : a.x + a.w / 2;
  return [[x0, a.y + a.h], [x0, turn], [x1, turn], [x1, b.y]];
}

/** Those corners as a path, rounded like the wires on the home page's board. */
function wire(points: Point[]) {
  const [first, ...rest] = points;
  if (!first) return "";
  let d = `M${first[0]} ${first[1]}`;
  let previous = first;
  rest.forEach((point, index) => {
    const next = rest[index + 1];
    if (next) {
      const [before, after] = [Math.hypot(point[0] - previous[0], point[1] - previous[1]), Math.hypot(next[0] - point[0], next[1] - point[1])];
      const r = Math.min(7, before / 2, after / 2);
      if (r > 0.5) {
        const towards = (other: Point, length: number) => `${point[0] + ((other[0] - point[0]) / length) * r} ${point[1] + ((other[1] - point[1]) / length) * r}`;
        d += `L${towards(previous, before)}Q${point[0]} ${point[1]} ${towards(next, after)}`;
        previous = point;
        return;
      }
    }
    d += `L${point[0]} ${point[1]}`;
    previous = point;
  });
  return d;
}

const steps = (path: string[]) => path.flatMap((id) => MOVES[id]?.label ?? []).join(" → ");
const ending = (path: string[]) => {
  const end = ENDS[path[path.length - 1] ?? ""];
  return end ? `${end.then} ${end.label}` : "";
};

export function Decisions() {
  const [frame, width] = useWidth<HTMLDivElement>(980);
  const [percent, setPercent] = useState(75);
  const justify = percent / 100;
  const watched = percent ? walk(justify) : ALONE;
  const { wide, height, boxes } = place(width);

  const on = (path: string[], [from, to]: [string, string]) => path.some((id, index) => id === from && path[index + 1] === to);
  const wires = WIRES.map((pair) => ({ id: pair.join(), d: wire(corners(pair[0], pair[1], boxes, wide)), alone: on(ALONE, pair), watched: percent > 0 && on(watched, pair) }));
  const state = (id: string) => `${percent && watched.includes(id) ? styles.taken : ""} ${ALONE.includes(id) ? styles.alone : watched.includes(id) ? "" : styles.idle}`;
  const style = (id: string) => {
    const box = boxes[id];
    return box ? { left: box.x, top: box.y, width: box.w, height: box.h } : {};
  };

  return (
    <div>
      <div className={styles.dial}>
        <label htmlFor="justify">How much you have to justify as you go</label>
        <div className={styles.track}>
          <input id="justify" type="range" min={0} max={100} step={1} value={percent} style={{ "--at": justify }} aria-valuetext={`${percent}%`} onChange={(event) => setPercent(Number(event.target.value))} />
          <p className={styles.ends} aria-hidden="true">
            <span>Nothing, you’re alone</span>
            <span>Every step</span>
          </p>
        </div>
      </div>
      <ul className={styles.legend}>
        <li>
          <i /> What your gut says
        </li>
        <li>
          <i className={styles.keySounds} /> How good it sounds out loud
        </li>
        <li>
          <i className={styles.keyAlone} /> Your path alone
        </li>
        <li>
          <i className={styles.keyWatched} /> Your path when watched
        </li>
      </ul>

      <div ref={frame} className={styles.graph} style={{ height }}>
        <svg viewBox={`0 0 ${width} ${height}`} width={width} height={height} aria-hidden="true">
          {wires.map((w) => (
            <path key={w.id} className={styles.wire} d={w.d} />
          ))}
          {wires.map((w) => w.watched && <path key={w.id} className={styles.marker} d={w.d} />)}
          {wires.map((w) => w.watched && !w.alone && <path key={w.id} className={styles.wireOnMarker} d={w.d} />)}
          {wires.map((w) => w.alone && <path key={w.id} className={styles.wireAlone} d={w.d} />)}
        </svg>
        <div className={`${styles.box} ${styles.start}`} style={style("start")}>
          <b>Some totals are wrong</b>
        </div>
        {Object.entries(MOVES).map(([id, move]) => (
          <div key={id} className={`${styles.box} ${state(id)}`} style={style(id)}>
            <b>{move.label}</b>
            <span>“{move.aloud}”</span>
            <span className={styles.bar} role="img" aria-label={`Gut ${Math.round(move.gut * 100)}, out loud ${Math.round(move.sounds * 100)}`}>
              <i style={{ width: `${(1 - justify) * move.gut * 100}%` }} />
              <i style={{ width: `${justify * move.sounds * 100}%` }} />
            </span>
          </div>
        ))}
        {Object.entries(ENDS).map(([id, end]) => (
          <div key={id} className={`${styles.box} ${styles.end} ${state(id)}`} style={style(id)}>
            <span>{end.then}</span>
            <b>
              {end.good ? <Check size={16} strokeWidth={3} aria-hidden="true" /> : <X size={16} strokeWidth={3} aria-hidden="true" />} {end.label}
            </b>
          </div>
        ))}
      </div>

      <div className={styles.paths} role="status">
        <p>
          <i className={styles.keyAlone} aria-hidden="true" />
          <b>Alone:</b> {steps(ALONE)}. {ending(ALONE)}
        </p>
        {percent > 0 && (
          <p>
            <i className={styles.keyWatched} aria-hidden="true" />
            <b>Watched:</b> {watched.join() === ALONE.join() ? "the same path. This much explaining doesn’t change it." : `${steps(watched)}. ${ending(watched)}`}
          </p>
        )}
      </div>
    </div>
  );
}
