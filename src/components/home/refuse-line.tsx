"use client";

import { useEffect, useRef, useState } from "react";

const WORDS = ["boring", "bland", "beige", "ordinary", "forgettable"];
const REST = 2200;
const TYPE = 75;
const DELETE = 41;
const EMPTY = 120;

const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

/**
 * The closing line. Its last word backspaces and the next one types in, then rests. It waits while
 * the line is off screen, the tab is hidden or the pointer rests on it; with reduced motion the word
 * swaps in one step. Screen readers always hear "Refuse boring."
 */
export function RefuseLine() {
  const [word, setWord] = useState(WORDS[0]);
  const [typing, setTyping] = useState(false);
  const line = useRef<HTMLHeadingElement>(null);
  const held = useRef(false);

  useEffect(() => {
    let visible = false;
    let busy = false;
    let alive = true;
    let index = 0;
    let rested = 0;
    const io = new IntersectionObserver(([entry]) => (visible = entry.isIntersecting), { threshold: 0.6 });
    if (line.current) io.observe(line.current);

    const change = async () => {
      busy = true;
      const from = WORDS[index];
      index = (index + 1) % WORDS.length;
      const to = WORDS[index];
      if (matchMedia("(prefers-reduced-motion: reduce)").matches) {
        setWord(to);
        busy = false;
        return;
      }
      setTyping(true);
      for (let n = from.length - 1; n >= 0 && alive; n--) {
        setWord(from.slice(0, n));
        await wait(DELETE);
      }
      await wait(EMPTY);
      for (let n = 1; n <= to.length && alive; n++) {
        setWord(to.slice(0, n));
        await wait(TYPE);
      }
      setTyping(false);
      busy = false;
    };

    const step = 100;
    const id = setInterval(() => {
      if (busy || !visible || document.hidden || held.current) return;
      rested += step;
      if (rested >= REST) {
        rested = 0;
        void change();
      }
    }, step);

    return () => {
      alive = false;
      clearInterval(id);
      io.disconnect();
    };
  }, []);

  return (
    <h2
      ref={line}
      id="closing-title"
      className="grid text-[clamp(3rem,8vw,6.5rem)] leading-[0.95] font-semibold tracking-[-0.05em]"
      onPointerEnter={() => (held.current = true)}
      onPointerLeave={() => (held.current = false)}
    >
      {/* Keeps room for the longest sentence, so the buttons below never move. */}
      <span aria-hidden className="invisible [grid-area:1/1]">
        Refuse forgettable.
      </span>
      <span className="[grid-area:1/1]">
        Refuse <span className="sr-only">boring</span>
        <span aria-hidden="true" className="whitespace-nowrap text-brand">
          <span data-slot="refuse-word">{word}</span>
          <span
            data-slot="refuse-caret"
            className={`ml-[0.04em] inline-block h-[0.78em] w-[0.06em] rounded-[1px] bg-brand align-[-0.04em] ${typing ? "" : "motion-safe:animate-[refuse-caret_1s_steps(1)_infinite]"}`}
          />
        </span>
        .
      </span>
    </h2>
  );
}
