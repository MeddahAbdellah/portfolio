import { useId, useRef, useState } from "react";
import type { KeyboardEvent, PointerEvent } from "react";
import { Check, Plus, X } from "lucide-react";
import styles from "./figures.module.css";
import { useWidth } from "./use-width";

/**
 * The interview as a little square: how much complexity each engineer has solved, hour by hour, and what an interview
 * cuts out of it (as wide as its time limit, as tall as its problem). You pass if your line leaves the square through
 * the top. The curves are a sketch; who passes is read off them for any square, not scripted.
 *
 * An interview also assumes that skill grows in a straight line. Readers can draw those lines, through the last thing
 * the square saw of each engineer, and compare them with the curves.
 *
 * Readers can also add the engineer they imagine, shape them, and say how many like that they have worked with. What
 * the figure answers comes from that shape and that number, nothing else.
 */

const DAY = 8;
const SMALL = 20;
/** A real problem in production. */
const REAL = 70;
/** How many past colleagues readers are asked to think of. */
const COLLEAGUES = 20;

type Engineer = {
  id: string;
  name: string;
  /** Under the name. Two halves, one per line on a small screen. */
  note?: [string, string];
  /** Changes things before understanding them. */
  actsFirst: boolean;
  fast: boolean;
  goesFar: boolean;
  /** Complexity solved after this many hours, from 0 to 100. */
  solved: (hour: number) => number;
  /** Where the name sits: above the end of the line, right under it, or beside the dot that shapes it. */
  label: "above" | "below" | "dot";
  line: string | undefined;
};

/** Reads first: nothing for a while, then a climb, steeper for those who read faster. Halfway up at `middle` hours. */
function afterReading(top: number, middle: number) {
  const spread = 0.1 + 0.15 * middle;
  const climb = (hour: number) => 1 / (1 + Math.exp((middle - hour) / spread));
  const start = climb(0);
  return (hour: number) => (top * (climb(hour) - start)) / (1 - start);
}

// When a fix breaks something else, and how far that sets the engineer back.
const REGRESSIONS: [hour: number, setback: number][] = [
  [1.4, 7],
  [2.2, 9],
  [3.3, 7],
  [4.1, 10],
  [5.2, 7],
  [6.1, 9],
  [7.2, 8],
  [8.3, 0],
];
/** Starts at once, then loses to regressions most of what each fix wins. */
function withRegressions(hour: number) {
  const reached = 34 * (1 - Math.exp(-hour / 0.65));
  const last = REGRESSIONS.findLastIndex(([at]) => at <= hour);
  const [at, setback] = REGRESSIONS[last] ?? [0, 0];
  const next = REGRESSIONS[last + 1]?.[0] ?? DAY + 1;
  const drop = 0.08;
  const lost = hour - at < drop ? (hour - at) / drop : 1 - (hour - at - drop) / (next - at - drop);
  return reached - setback * lost;
}

const ENGINEERS: Engineer[] = [
  { id: "acts", name: "Acts first", note: ["each fix breaks", "something else"], actsFirst: true, fast: true, goesFar: false, solved: withRegressions, label: "above", line: styles.lineSecond },
  { id: "understands", name: "Understands first", actsFirst: false, fast: false, goesFar: true, solved: afterReading(94, 3.85), label: "above", line: styles.lineMain },
];
const OTHERS: Engineer[] = [
  { id: "both", name: "Fast, and goes far", actsFirst: false, fast: true, goesFar: true, solved: afterReading(88, 2.1), label: "below", line: styles.lineDashed },
  { id: "neither", name: "Slow, and stops early", actsFirst: false, fast: false, goesFar: false, solved: afterReading(22, 3.6), label: "below", line: styles.lineDotted },
];

/** The engineer the reader imagines: halfway up after this many hours, and up to this complexity. */
type Shape = { middle: number; top: number };
/** To begin with, the one people bring up: through within the hour, and as far as anyone. */
const IMAGINED: Shape = { middle: 1.05, top: 92 };
function imagined({ middle, top }: Shape): Engineer {
  const solved = afterReading(top, middle);
  return { id: "yours", name: "The one you imagine", actsFirst: false, fast: false, goesFar: solved(DAY) >= REAL, solved, label: "dot", line: styles.lineYours };
}

const INTERVIEWS = [
  { name: "An interview", hours: 1, size: SMALL },
  { name: "Same problem, a whole day", hours: DAY, size: SMALL },
  { name: "A production problem, a whole day", hours: DAY, size: REAL },
];

/** The minute an engineer solves a problem of this size, if they do within these hours. */
function solvedAt(engineer: Engineer, size: number, hours: number): number | null {
  for (let minute = 0; minute <= hours * 60; minute++) if (engineer.solved(minute / 60) >= size) return minute;
  return null;
}

/** Rounded the way a sketch deserves: to five minutes, then to half hours, then to ten hours. */
function duration(minutes: number) {
  if (minutes > 20 * 60) return `${Math.round(minutes / 600) * 10}\u00a0hours`;
  if (minutes < 58) return `${Math.max(5, Math.round(minutes / 5) * 5)}\u00a0minutes`;
  const halves = Math.round(minutes / 30);
  if (halves === 2) return "an hour";
  return `${Math.floor(halves / 2)}${halves % 2 ? "½" : ""}\u00a0hours`;
}
const timeLimit = (hours: number) => (hours < 1 ? `${hours * 60} minutes` : hours === 1 ? "1 hour" : `${Math.floor(hours)}${{ 0.25: "¼", 0.5: "½", 0.75: "¾" }[hours % 1] ?? ""} hours`);

type Result = {
  engineer: Engineer;
  /** The minutes it takes them to solve the problem: in time, and in a whole day. */
  at: number | null;
  inADay: number | null;
  /** What the interview assumes: that they solve as much every hour as in the part it saw. */
  pace: number;
};

/** Who goes furthest in a straight line, and who does. */
function assumption(results: Result[]) {
  const furthest = (reach: (result: Result) => number) => results.reduce((best, result) => (reach(result) > reach(best) ? result : best)).engineer.name;
  const assumed = furthest((result) => result.pace);
  const real = furthest((result) => result.engineer.solved(DAY));
  return assumed === real ? `The interview assumes “${real}” will go furthest, and it’s right.` : `The interview assumes “${assumed}” will go furthest. In fact, “${real}” does.`;
}

function verdict(results: Result[]) {
  if (results.every((result) => result.at === null)) return "Nobody gets through. The problem is too big for the time.";
  if (results.every((result) => result.at !== null)) return "Everybody gets through. The problem is too small to tell them apart.";
  const known = results.filter((result) => result.engineer.id !== "yours");
  const yours = results.find((result) => result.engineer.id === "yours");
  if (known.every((result) => result.at === null)) return "Only the one you imagine gets through.";
  if (known.every((result) => result.at !== null)) return "Everybody gets through, except the one you imagine.";
  const picks = (test: (engineer: Engineer) => boolean) => known.every((result) => test(result.engineer) === (result.at !== null));
  const pick = picks((engineer) => engineer.actsFirst)
    ? "It picks whoever acts first, whatever they break later."
    : picks((engineer) => engineer.goesFar)
      ? "It picks whoever can solve a real problem in production, however long they take to start."
      : picks((engineer) => engineer.fast)
        ? "It picks whoever is fast, whatever they can solve later."
        : picks((engineer) => engineer.fast && engineer.goesFar)
          ? "It picks the one who does both. The one who understands first can solve it too, and is out."
          : `Through: ${known.flatMap((result) => (result.at === null ? [] : result.engineer.name.toLowerCase())).join("; ")}.`;
  return yours ? `${pick} The one you imagine ${yours.at === null ? "is out" : "gets through"}.` : pick;
}

/** How the imagined engineer fares in a one-hour interview, and after it. */
type Kind = "both" | "late" | "stuck" | "neither";
const kindOf = (inTime: boolean, goesFar: boolean): Kind => (inTime ? (goesFar ? "both" : "stuck") : goesFar ? "late" : "neither");
const WHO: Record<Kind, (minutes: number | null) => string> = {
  both: (minutes) => `They understand a system they’ve never seen, fix it in ${duration(minutes ?? 60)}, break nothing, and still go far.`,
  late: () => "They go far, and they need more than an hour to get going.",
  stuck: (minutes) => `They solve the interview’s problem in ${duration(minutes ?? 60)}, and don’t get much further.`,
  neither: () => "They run out of time in the interview, and they don’t go far either.",
};

/** What the reader's own count says. The last step puts the two kinds who go far side by side. */
function reply(kind: Kind, counts: Partial<Record<Kind, number>>) {
  const count = counts[kind];
  if (count === undefined) return "Slide along the row to answer.";
  if ((kind === "both" || kind === "late") && counts.both !== undefined && counts.late !== undefined) {
    return `By your own count, an hour lets in ${counts.both || "none"} of the people who go far, and turns away ${counts.late || "none"}.`;
  }
  const said = count ? `${count} in ${COLLEAGUES}.` : "None.";
  if (kind === "both") return `${said} Now drag the dot to the right, to someone who goes just as far but can’t do it in an hour. How many of those?`;
  if (kind === "late") return `${said} ${count ? `An hour turns ${count === 1 ? "them" : "them all"} away.` : ""} Now drag the dot to the left, until they make it within the hour. How many of those?`;
  return `${said} ${count ? `An hour ${kind === "stuck" ? "lets them in" : "turns them away, and so would a production problem"}.` : ""}`;
}

const clamp = (value: number, low: number, high: number) => Math.min(high, Math.max(low, value));

/** A bit of an engineer's line, to find them on the chart. */
const Sample = ({ engineer }: { engineer: Engineer }) => (
  <svg width="30" height="10" aria-hidden="true">
    <path className={`${styles.line} ${engineer.line ?? ""}`} d="M1 5H29" />
  </svg>
);

export function Square() {
  const [frame, width] = useWidth<HTMLDivElement>(980);
  const svg = useRef<SVGSVGElement>(null);
  const countId = useId();
  const [hours, setHours] = useState(1);
  const [size, setSize] = useState(SMALL);
  const [everyone, setEveryone] = useState(false);
  const [straight, setStraight] = useState(false);
  const [yours, setYours] = useState<Shape | null>(null);
  const [shaped, setShaped] = useState(false);
  const [counts, setCounts] = useState<Partial<Record<Kind, number>>>({});

  const small = width < 640;
  const height = small ? 340 : 440;
  const plot = { left: 30, right: width - 8, top: 30, bottom: height - 58 };
  const x = (hour: number) => plot.left + (hour / DAY) * (plot.right - plot.left);
  const y = (solved: number) => plot.bottom - (solved / 100) * (plot.bottom - plot.top);
  /** Clear of the line where a name under it starts, about 6.5px per letter back from the end. */
  const under = (engineer: Engineer) => y(engineer.solved(DAY - (engineer.name.length * 6.5) / (x(1) - x(0)))) + 20;

  const mine = yours && imagined(yours);
  const shown = [...ENGINEERS, ...(everyone ? OTHERS : []), ...(mine ? [mine] : [])];
  const results = shown.map((engineer): Result => {
    const at = solvedAt(engineer, size, hours);
    return { engineer, at, inADay: solvedAt(engineer, size, DAY), pace: at === null ? engineer.solved(hours) / hours : (size * 60) / at };
  });

  // The question is always about a one-hour interview, whatever the square is at the moment.
  const inAnHour = mine && solvedAt(mine, SMALL, 1);
  const kind = mine && kindOf(inAnHour !== null, mine.goesFar);
  const elsewhere = Object.entries(counts).reduce((sum, [other, count]) => (other === kind ? sum : sum + count), 0);
  const count = (kind && counts[kind]) ?? 0;

  const resize = (nextHours: number, nextSize: number) => {
    setHours(clamp(Math.round(nextHours * 4) / 4, 0.25, DAY));
    setSize(clamp(Math.round(nextSize), 5, 98));
  };
  const shape = (middle: number, top: number) => {
    setYours({ middle: clamp(Math.round(middle * 20) / 20, 0.4, 7), top: clamp(Math.round(top), 10, 100) });
    setShaped(true);
  };
  /** Where a drag is on the chart, in hours and in complexity. */
  const held = (event: PointerEvent<SVGGElement>, move: (hour: number, solved: number) => void) => {
    if (!event.currentTarget.hasPointerCapture(event.pointerId) || !svg.current) return;
    const box = svg.current.getBoundingClientRect();
    const scale = width / box.width;
    move((((event.clientX - box.left) * scale - plot.left) / (plot.right - plot.left)) * DAY, ((plot.bottom - (event.clientY - box.top) * scale) / (plot.bottom - plot.top)) * 100);
  };
  const arrows = (event: KeyboardEvent, move: (right: number, up: number) => void) => {
    const step = { ArrowRight: [1, 0], ArrowLeft: [-1, 0], ArrowUp: [0, 1], ArrowDown: [0, -1] }[event.key];
    if (!step) return;
    event.preventDefault();
    move(step[0] ?? 0, step[1] ?? 0);
  };

  // The blue dot, and whether its name fits beside it: not on top of the other names, nor of the square's corner.
  const dot = { x: x(yours?.middle ?? 0), y: y(mine?.solved(yours?.middle ?? 0) ?? 0) };
  const onCorner = Math.abs(dot.y - y(size)) < 24 && x(hours) > dot.x && x(hours) < dot.x + 64;
  const named = dot.x < plot.right - (small ? 152 : 292) && !onCorner;

  // Straight lines run to the edge of the chart: the top, or the end of the day. The steepest one carries the name, at
  // its end or, when the engineers' names are there already, halfway up.
  const edge = (pace: number) => Math.min(DAY, 100 / pace);
  const steepest = Math.max(...results.map((result) => result.pace));
  const label = edge(steepest) < (small ? 5 : 7) ? edge(steepest) : edge(steepest) / 2;
  const tip = { x: x(label), y: y(steepest * label) };
  const roomLeft = tip.x > plot.left + (small ? 76 : 202);

  /** The outline that keeps a name readable over lines takes the colour behind it, which changes inside the square. */
  const outline = (left: number, top: number) => (left < x(hours) && top > y(size) ? styles.onSquare : "");

  const path = (engineer: Engineer) => {
    let d = "";
    for (let step = 0; step <= DAY * 50; step++) d += `${step ? "L" : "M"}${x(step / 50).toFixed(1)} ${y(engineer.solved(step / 50)).toFixed(1)}`;
    return d;
  };

  return (
    <div>
      <div className={styles.controls}>
        {INTERVIEWS.map((interview) => (
          <button key={interview.name} type="button" className={styles.chip} aria-pressed={hours === interview.hours && size === interview.size} onClick={() => resize(interview.hours, interview.size)}>
            <span>{interview.name}</span>
          </button>
        ))}
        <div className={styles.adds}>
          <button type="button" className={`${styles.chip} ${styles.add} ${styles.addOthers}`} aria-pressed={everyone} onClick={() => setEveryone(!everyone)}>
            <Plus size={15} strokeWidth={3} aria-hidden="true" />
            <span>Two more engineers</span>
          </button>
          <button type="button" className={`${styles.chip} ${styles.add} ${styles.addYours}`} aria-pressed={yours !== null} onClick={() => setYours(yours ? null : IMAGINED)}>
            <Plus size={15} strokeWidth={3} aria-hidden="true" />
            <span>The one you imagine</span>
          </button>
          <button type="button" className={`${styles.chip} ${styles.add}`} aria-pressed={straight} onClick={() => setStraight(!straight)}>
            <Plus size={15} strokeWidth={3} aria-hidden="true" />
            <span>What the interview assumes</span>
          </button>
        </div>
      </div>

      <div ref={frame} className={styles.frame}>
        <svg ref={svg} viewBox={`0 0 ${width} ${height}`} width="100%" role="group" aria-label="Complexity solved over a working day, with the interview drawn as a square in the corner. The results are listed below.">
          <rect className={styles.square} x={x(0)} y={y(size)} width={x(hours) - x(0)} height={y(0) - y(size)} />
          <path className={styles.axis} d={`M${plot.left} ${plot.top - 12}V${plot.bottom}H${plot.right}`} />
          {[2, 4, 6, 8].map((hour) => (
            <g key={hour}>
              <path className={styles.axis} d={`M${x(hour)} ${plot.bottom}v5`} />
              <text className={styles.tick} x={x(hour)} y={plot.bottom + 20} textAnchor={hour === DAY ? "end" : "middle"}>
                {hour} h
              </text>
            </g>
          ))}
          <text className={styles.axisName} x={plot.left - 4} y={plot.top - 18}>
            ↑ Complexity solved
          </text>
          <text className={styles.axisName} x={plot.right} y={height - 8} textAnchor="end">
            {small ? "Time →" : "Time on the problem →"}
          </text>

          {straight &&
            results.map(({ engineer, pace }) => (
              <path key={engineer.id} className={`${styles.ray} ${ENGINEERS.includes(engineer) ? "" : styles.faint}`} pathLength={1} d={`M${x(0)} ${y(0)}L${x(edge(pace))} ${y(pace * edge(pace))}`} />
            ))}
          {shown.map((engineer) => (
            <path key={engineer.id} className={`${styles.line} ${engineer.line ?? ""}`} d={path(engineer)} />
          ))}
          {straight && (
            <text className={`${styles.aside} ${styles.assumed} ${outline(tip.x - 60, tip.y)}`} x={tip.x + (roomLeft ? -20 : 10)} y={tip.y + 11} textAnchor={roomLeft ? "end" : "start"}>
              {small ? "assumed" : "what the interview assumes"}
            </text>
          )}
          {!small && hours <= 1 && shown.length === ENGINEERS.length && (
            <text className={styles.aside} x={x(1.12)} y={y(6.5)}>
              still reading
            </text>
          )}
          {shown.map((engineer) => {
            if (engineer.label === "dot") return null;
            const end = y(engineer.id === "acts" ? 34 : engineer.solved(DAY));
            const note = !engineer.note ? [] : small ? engineer.note : [engineer.note.join(" ")];
            const top = engineer.label === "above" ? end - (note.length ? 9 + 18 * note.length : 10) : under(engineer);
            return (
              <text key={engineer.id} className={`${styles.name} ${outline(plot.right - 60, top - 12)}`} x={plot.right} y={top} textAnchor="end">
                {engineer.name}
                {note.map((line) => (
                  <tspan key={line} className={styles.aside} x={plot.right} dy="18">
                    {line}
                  </tspan>
                ))}
              </text>
            );
          })}

          <path className={styles.dimension} d={`M${x(0)} ${plot.bottom + 28}v8M${x(0)} ${plot.bottom + 32}H${x(hours)}M${x(hours)} ${plot.bottom + 28}v8`} />
          <text className={styles.dimensionName} x={x(0)} y={height - 8}>
            The interview: {timeLimit(hours)}
          </text>
          <path className={styles.dimension} d={`M${plot.left - 14} ${y(0)}h8M${plot.left - 10} ${y(0)}V${y(size)}M${plot.left - 14} ${y(size)}h8`} />
          <text className={styles.dimensionName} transform={`translate(${plot.left - 17} ${y(0)}) rotate(-90)`}>
            its problem
          </text>

          {results.map(({ engineer, at }) => {
            const cx = at === null ? x(hours) : x(at / 60);
            const cy = at === null ? y(Math.min(engineer.solved(hours), size)) : y(size);
            return (
              <g key={engineer.id} className={`${at === null ? styles.out : styles.through} ${engineer === mine ? styles.mine : ""}`} transform={`translate(${cx} ${cy})`}>
                <circle r={small && at !== null ? 5 : 9} />
                {at === null ? <X x={-6} y={-6} size={12} strokeWidth={3} aria-hidden="true" /> : !small && <Check x={-6} y={-6} size={12} strokeWidth={3} aria-hidden="true" />}
              </g>
            );
          })}

          <g
            className={`${styles.handle} ${styles.resize}`}
            transform={`translate(${x(hours)} ${y(size)})`}
            role="slider"
            tabIndex={0}
            aria-label="The corner of the square: left and right change the time, up and down change the size of the problem"
            aria-valuemin={0.25}
            aria-valuemax={DAY}
            aria-valuenow={hours}
            aria-valuetext={`${timeLimit(hours)}, a problem ${size <= 30 ? "small enough for an interview" : size < 60 ? "of medium size" : "as big as the ones in production"}`}
            onPointerDown={(event) => event.currentTarget.setPointerCapture(event.pointerId)}
            onPointerMove={(event) => held(event, resize)}
            onKeyDown={(event) => arrows(event, (right, up) => resize(hours + right / 4, size + up * 5))}
          >
            <rect className={styles.grab} x="-24" y="-24" width="48" height="48" />
            <rect className={styles.corner} x="-8" y="-8" width="16" height="16" />
          </g>

          {yours && mine && (
            <g
              className={styles.handle}
              transform={`translate(${dot.x} ${dot.y})`}
              role="slider"
              tabIndex={0}
              aria-label="The engineer you imagine: left and right change how soon they get going, up and down how far they go"
              aria-valuemin={0.4}
              aria-valuemax={7}
              aria-valuenow={yours.middle}
              aria-valuetext={kind ? WHO[kind](inAnHour) : ""}
              onPointerDown={(event) => event.currentTarget.setPointerCapture(event.pointerId)}
              onPointerMove={(event) => held(event, (hour, solved) => shape(hour, solved / afterReading(1, clamp(hour, 0.4, 7))(clamp(hour, 0.4, 7))))}
              onKeyDown={(event) => arrows(event, (right, up) => shape(yours.middle + right / 10, yours.top + up * 5))}
            >
              <circle className={styles.grab} r="26" />
              {!shaped && <circle className={styles.pulse} r="9" />}
              <circle className={styles.dot} r="9" />
              {named && (
                <text className={`${styles.name} ${outline(dot.x + 30, dot.y)}`} x="16" y="6">
                  Yours
                </text>
              )}
            </g>
          )}
        </svg>
      </div>

      {mine && kind && (
        <section className={styles.yours} aria-label="The engineer you imagine">
          <p>
            <b>The one you imagine</b> {WHO[kind](inAnHour)} <span>Drag the blue dot to change them.</span>
          </p>
          <label htmlFor={countId}>How many of the last {COLLEAGUES} engineers you worked with were like that?</label>
          <div className={styles.people}>
            <i>0</i>
            {Array.from({ length: COLLEAGUES }, (_, person) => (
              <i key={person} className={person < count ? styles.like : person < count + elsewhere ? styles.counted : styles.person} />
            ))}
            <input
              id={countId}
              type="range"
              min={0}
              max={COLLEAGUES}
              step={1}
              value={count}
              aria-valuetext={`${count} in ${COLLEAGUES}`}
              onChange={(event) => setCounts({ ...counts, [kind]: Math.min(Number(event.target.value), COLLEAGUES - elsewhere) })}
            />
          </div>
          <p role="status">{reply(kind, counts)}</p>
        </section>
      )}

      <p className={styles.verdict} role="status">
        {straight ? assumption(results) : verdict(results)}
      </p>
      {straight ? (
        <table className={styles.compare}>
          <thead>
            <tr>
              <th scope="col">A production problem</th>
              <th scope="col">The interview assumes</th>
              <th scope="col">In fact</th>
            </tr>
          </thead>
          <tbody>
            {results.map(({ engineer, pace }) => {
              const real = solvedAt(engineer, REAL, DAY);
              // Long after the day, for those whose line stops climbing before that.
              const never = engineer.solved(1000) < REAL;
              return (
                <tr key={engineer.id}>
                  <th scope="row">
                    <Sample engineer={engineer} />
                    {engineer.name}
                  </th>
                  <td>{duration((REAL / pace) * 60)}</td>
                  <td>{real !== null ? duration(real) : never ? "never" : "more than a day"}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      ) : (
        <ul className={styles.results}>
          {results.map(({ engineer, at, inADay }) => (
            <li key={engineer.id}>
              <Sample engineer={engineer} />
              <b>{engineer.name}</b>
              <span>
                {at !== null
                  ? `Through, after ${duration(at)}.`
                  : inADay !== null
                    ? `Out of time. Would have solved it after ${duration(inADay)}.`
                    : `Out of time. ${hours === DAY ? "Never solves it." : "Wouldn’t have solved it in a whole day either."}`}
              </span>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
