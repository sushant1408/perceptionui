"use client";

import { Pause, Play } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import DialogDemo from "@/registry/perception/examples/dialog-demo";
import { Button } from "@/registry/perception/ui/button";
import { Slider } from "@/registry/perception/ui/slider";

const DURATION = 380;
const clamp = (v: number) => Math.min(1, Math.max(0, v));

/** cubic-bezier(x1, y1, x2, y2) as a function of time, solved for x with Newton's method. */
function bezier(x1: number, y1: number, x2: number, y2: number) {
  const at = (a: number, b: number, t: number) => 3 * a * t * (1 - t) ** 2 + 3 * b * t ** 2 * (1 - t) + t ** 3;
  const slope = (a: number, b: number, t: number) => 3 * a * (1 - t) ** 2 + 6 * (b - a) * t * (1 - t) + 3 * (1 - b) * t ** 2;
  return (x: number) => {
    let t = x;
    for (let i = 0; i < 8; i++) {
      const d = slope(x1, x2, t);
      if (Math.abs(d) < 1e-6) break;
      t -= (at(x1, x2, t) - x) / d;
      t = clamp(t);
    }
    return at(y1, y2, t);
  };
}
const ease = bezier(0.32, 0.72, 0, 1);

/** The Dialog's opening, frame by frame: scrub it along its curve, play it, then open the real one. */
export function MotionLab() {
  const [t, setT] = useState(0.62);
  const [playing, setPlaying] = useState(false);
  const stage = useRef<HTMLDivElement>(null);
  const [size, setSize] = useState({ w: 480, h: 320 });
  const frame = useRef(0);

  useEffect(() => {
    const el = stage.current;
    if (!el) return;
    const ro = new ResizeObserver(() => setSize({ w: el.clientWidth, h: el.clientHeight }));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);
  useEffect(() => () => cancelAnimationFrame(frame.current), []);

  const play = () => {
    if (playing) {
      cancelAnimationFrame(frame.current);
      setPlaying(false);
      return;
    }
    // With reduced motion, Play shows the opened frame rather than moving through the others.
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setT(1);
      return;
    }
    const duration = DURATION;
    const from = t >= 1 ? 0 : t;
    const start = performance.now() - from * duration;
    setPlaying(true);
    const step = (now: number) => {
      const next = clamp((now - start) / duration);
      setT(next);
      if (next < 1) frame.current = requestAnimationFrame(step);
      else setPlaying(false);
    };
    frame.current = requestAnimationFrame(step);
  };

  // The panel grows from the trigger's box to its own, along the easing curve.
  const e = ease(t);
  const trigger = { x: size.w * 0.06, y: size.h * 0.8, w: size.w * 0.24, h: size.h * 0.12 };
  const panel = { x: size.w * 0.14, y: size.h * 0.16, w: size.w * 0.72, h: size.h * 0.6 };
  const lerp = (a: number, b: number) => a + (b - a) * e;
  const box = { x: lerp(trigger.x, panel.x), y: lerp(trigger.y, panel.y), w: lerp(trigger.w, panel.w), h: lerp(trigger.h, panel.h) };

  const path = "M0 200 C 64 56, 0 0, 200 0";
  return (
    <div className="flex flex-col gap-4">
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-[minmax(0,1fr)_200px]">
        <div ref={stage} className="relative aspect-[3/2] overflow-hidden rounded-2xl bg-card inset-ring inset-ring-foreground/10">
          <div aria-hidden className="absolute inset-x-5 top-5 flex flex-col gap-2">
            <span className="h-2.5 w-1/3 rounded-full bg-accent" />
            <span className="h-2.5 w-1/2 rounded-full bg-accent" />
            <span className="h-2.5 w-2/5 rounded-full bg-accent" />
          </div>
          <div aria-hidden className="absolute inset-0 bg-black" style={{ opacity: 0.6 * e }} />
          <div
            aria-hidden
            className="absolute flex items-center justify-center rounded-lg bg-primary text-sm font-medium text-primary-foreground"
            style={{ left: trigger.x, top: trigger.y, width: trigger.w, height: trigger.h, opacity: 1 - e }}
          >
            Rename
          </div>
          <div
            aria-hidden
            className="absolute overflow-hidden bg-popover inset-ring inset-ring-foreground/10"
            style={{ left: 0, top: 0, width: panel.w, height: panel.h, borderRadius: 8 + 8 * e, transformOrigin: "0 0", transform: `translate(${box.x}px, ${box.y}px) scale(${box.w / panel.w}, ${box.h / panel.h})` }}
          >
            <div className="flex h-full flex-col gap-3 p-5" style={{ opacity: clamp((e - 0.55) / 0.45) }}>
              <span className="font-medium">Rename project</span>
              <span className="h-8 rounded-lg inset-ring inset-ring-foreground/15" />
              <span className="mt-auto ml-auto h-8 w-20 rounded-lg bg-primary" />
            </div>
          </div>
        </div>
        <figure className="flex flex-col gap-3 rounded-2xl bg-card p-4 inset-ring inset-ring-foreground/10">
          <svg viewBox="-10 -10 220 220" className="w-full overflow-visible" aria-hidden>
            <path d="M0 200 L200 200 M0 200 L0 0" className="stroke-border" fill="none" strokeWidth={1.5} />
            <path d={path} className="stroke-brand" fill="none" strokeWidth={2.5} strokeLinecap="round" />
            <circle cx={t * 200} cy={200 - e * 200} r={7} className="fill-brand stroke-card" strokeWidth={3} />
          </svg>
          <figcaption className="flex flex-col gap-0.5 font-mono text-xs text-muted-foreground">
            <span className="tabular-nums">t {Math.round(t * DURATION)}ms of {DURATION}ms</span>
            <span>cubic-bezier(0.32, 0.72, 0, 1)</span>
          </figcaption>
        </figure>
      </div>
      <div className="flex flex-wrap items-center gap-3">
        <Button variant="outline" size="icon" aria-label={playing ? "Pause" : "Play the opening"} onClick={play}>
          {playing ? <Pause aria-hidden /> : <Play aria-hidden />}
        </Button>
        <Slider
          value={Math.round(t * 100)}
          onValueChange={(value) => {
            cancelAnimationFrame(frame.current);
            setPlaying(false);
            setT((Array.isArray(value) ? value[0] : value) / 100);
          }}
          locale="en-US"
          className="min-w-48 flex-1"
          aria-label="Scrub the opening"
        />
        <DialogDemo />
      </div>
    </div>
  );
}
