"use client";

import { type PointerEvent, useRef } from "react";

const WORD = "perceptionui";

/** The name, set as wide as the page. Letters near the pointer lift and take the accent, falling off with distance. */
export function Wordmark() {
  const letters = useRef<(HTMLSpanElement | null)[]>([]);
  const frame = useRef(0);

  const onMove = (event: PointerEvent<HTMLDivElement>) => {
    if (event.pointerType !== "mouse") return;
    const x = event.clientX;
    cancelAnimationFrame(frame.current);
    frame.current = requestAnimationFrame(() => {
      for (const el of letters.current) {
        if (!el) continue;
        const box = el.getBoundingClientRect();
        const d = (x - (box.left + box.width / 2)) / Math.max(80, box.width * 1.4);
        el.style.setProperty("--k", Math.exp(-d * d).toFixed(3));
      }
    });
  };
  const onLeave = () => {
    cancelAnimationFrame(frame.current);
    for (const el of letters.current) el?.style.setProperty("--k", "0");
  };

  return (
    <div onPointerMove={onMove} onPointerLeave={onLeave} aria-hidden="true" className="mx-auto w-full max-w-6xl overflow-hidden px-6 pt-4 select-none">
      <div className="flex justify-between text-[min(15.5vw,11rem)] leading-[0.78] font-semibold tracking-[-0.06em]">
        {[...WORD].map((letter, i) => (
          <span
            key={i}
            ref={(el) => {
              letters.current[i] = el;
            }}
            className="inline-block translate-y-[calc(var(--k,0)*-28px)] text-[color-mix(in_oklch,var(--color-brand)_calc(var(--k,0)*100%),var(--color-foreground))] transition-[translate,color] duration-200 ease-out motion-reduce:translate-y-0"
          >
            {letter}
          </span>
        ))}
      </div>
    </div>
  );
}
