import { useEffect, useRef, useState } from "react";
import styles from "./figures.module.css";

/**
 * One answer written two ways and stopped at the same minute: word after word, as most language models do, or all at
 * once out of noise, as diffusion models do (they start from random words and settle the right ones, pass after pass,
 * anywhere in the answer). Both have every word in place at the same minute, so only the middle differs.
 */

const ANSWER =
  "The model is fine. The orders tool stops at 100 rows and doesn’t say so, so big customers get wrong totals. Have the tool add up the total itself, keep its limit for everyone else who calls it, and leave the prompt alone.".split(
    " ",
  );
const FINISH = 120;
const INTERVIEW = 60;
const NOISE = "#%&*+=<>~^$@";

/** A fixed number from 0 to 1 for a seed, so the noise is the same on the server and on every visit. */
function random(seed: number) {
  let t = (seed + 0x6d2b79f5) | 0;
  t = Math.imul(t ^ (t >>> 15), t | 1);
  t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
}

/** The minute each word is written, in order and at a steady pace. */
const WRITTEN = ANSWER.map((_, index) => ((index + 1) / ANSWER.length) * FINISH);
/** The minute each word settles: in no order, few at first and most near the end (the cosine schedule). The seed is one
    where the words settled halfway are spread over the whole answer, rather than next to each other. */
const SEED = 1996;
const SETTLED = (() => {
  const order = ANSWER.map((_, index) => index).sort((a, b) => random(a * 7 + SEED) - random(b * 7 + SEED));
  return ANSWER.map((_, index) => (2 / Math.PI) * Math.acos(1 - (order.indexOf(index) + 1) / ANSWER.length) * FINISH);
})();

const noise = (word: string, index: number, minute: number) => [...word].map((_, letter) => NOISE[Math.floor(random(index * 97 + letter * 13 + minute * 1009) * NOISE.length)]).join("");
const share = (minutes: number[], minute: number) => minutes.filter((at) => at <= minute + 0.001).length / minutes.length;

export function Cut() {
  const [minute, setMinute] = useState(INTERVIEW);
  const frame = useRef(0);
  useEffect(() => () => cancelAnimationFrame(frame.current), []);

  const written = share(WRITTEN, minute);
  const settled = share(SETTLED, minute);
  const last = WRITTEN.filter((at) => at <= minute + 0.001).length - 1;

  const move = (next: number) => {
    cancelAnimationFrame(frame.current);
    setMinute(next);
  };
  const finish = () => {
    cancelAnimationFrame(frame.current);
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return setMinute(FINISH);
    const started = performance.now();
    const tick = (now: number) => {
      const next = Math.min(FINISH, minute + ((now - started) / 1000) * 20);
      setMinute(Math.round(next));
      if (next < FINISH) frame.current = requestAnimationFrame(tick);
    };
    frame.current = requestAnimationFrame(tick);
  };

  return (
    <div>
      <div className={styles.dial}>
        <label htmlFor="cut-minute">
          Stop both at minute <b>{minute}</b>
        </label>
        <div className={styles.track}>
          <input id="cut-minute" type="range" min={0} max={FINISH} step={1} value={minute} style={{ "--at": minute / FINISH }} onChange={(event) => move(Number(event.target.value))} />
          <p className={styles.ends} aria-hidden="true">
            <span>Start</span>
            <span>A one-hour interview</span>
            <span>Both finish</span>
          </p>
        </div>
        <button type="button" className={styles.chip} onClick={minute < FINISH ? finish : () => move(INTERVIEW)}>
          <span>{minute < FINISH ? "Let both finish" : `Stop at ${INTERVIEW} again`}</span>
        </button>
      </div>

      <div className={styles.pair}>
        <section className={styles.sheet} aria-label="One word after the other">
          <h3>One word after the other</h3>
          <p className={styles.how}>How most language models write</p>
          <p className={styles.answer}>
            {ANSWER.map((word, index) => (
              <span key={index} className={index > last ? styles.unwritten : undefined} aria-hidden={index > last}>
                <span className={index === last && written < 1 ? styles.caret : undefined}>{word}</span>{" "}
              </span>
            ))}
          </p>
          <p className={styles.verdictLine}>
            <span>What the interviewer writes</span>
            {written === 0 ? "Hasn’t started." : written < 1 ? "Good progress, easy to follow." : "Solved it."}
          </p>
        </section>
        <section className={styles.sheet} aria-label="All at once, out of noise">
          <h3>All at once, out of noise</h3>
          <p className={styles.how}>How diffusion models write</p>
          <p className={styles.answer} aria-hidden={settled < 1}>
            {ANSWER.map((word, index) => {
              const ready = (SETTLED[index] ?? 0) <= minute + 0.001;
              return (
                <span key={index}>
                  <span className={!ready ? styles.noise : settled < 1 ? styles.settled : undefined}>{ready ? word : noise(word, index, minute)}</span>{" "}
                </span>
              );
            })}
          </p>
          {settled < 1 && <p className={styles.hidden}>{Math.round(settled * 100)}% of the words are in place, scattered through noise.</p>}
          <p className={styles.verdictLine}>
            <span>What the interviewer writes</span>
            {settled < 0.9 ? "Can’t tell where this is going." : settled < 1 ? "Came together too late." : "Solved it."}
          </p>
        </section>
      </div>
    </div>
  );
}
