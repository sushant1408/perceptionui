"use client";

import { gsap, SplitText, toEase } from "@/registry/perception/lib/text-motion";

/** Room around the text, so particles and dots can drift past its edges. */
const PAD = 24;

export interface Raster {
  /** The canvas the effect draws on, laid over the text with PAD pixels around it. */
  canvas: HTMLCanvasElement;
  /** The text drawn once, offscreen, at the exact spot of every letter on the page. */
  mask: HTMLCanvasElement;
  /** The canvas's size in CSS pixels. */
  width: number;
  height: number;
  /** Device pixels per CSS pixel, at most 2. */
  dpr: number;
  /** The text's color. */
  color: string;
  /** The real text, for effects that hand over to it themselves. */
  text: HTMLElement;
}

/** Sets an effect up on a raster and returns a function that draws one frame, for progress 0 to 1. */
export type RasterDraw = (raster: Raster) => (progress: number) => void;

/** The real text and the canvas over it. Put it inside the entrance's copy, whose class is `"relative block"`. */
export function RasterLayers({ children }: { children: string }) {
  return (
    <>
      <span data-text-raster="" className="block">
        {children}
      </span>
      <canvas aria-hidden="true" className="pointer-events-none absolute invisible" />
    </>
  );
}

/** The canvas's 2D context, scaled so one unit is one CSS pixel. */
export function ctx2d(raster: Raster) {
  const ctx = raster.canvas.getContext("2d")!;
  ctx.setTransform(raster.dpr, 0, 0, raster.dpr, 0, 0);
  return ctx;
}

/** How much of the text covers a point, from 0 to 1, in CSS pixels on the canvas. */
export function alphaAt(raster: Raster) {
  const { data } = raster.mask.getContext("2d")!.getImageData(0, 0, raster.mask.width, raster.mask.height);
  return (x: number, y: number) => data[(Math.floor(y * raster.dpr) * raster.mask.width + Math.floor(x * raster.dpr)) * 4 + 3] / 255;
}

function rasterize(text: HTMLElement, box: DOMRect, width: number, height: number, dpr: number) {
  const mask = document.createElement("canvas");
  mask.width = width * dpr;
  mask.height = height * dpr;
  const ctx = mask.getContext("2d");
  if (!ctx) return null;
  ctx.scale(dpr, dpr);
  const style = getComputedStyle(text);
  ctx.font = `${style.fontWeight} ${style.fontSize} ${style.fontFamily}`;
  ctx.fillStyle = style.color;
  // Each letter is drawn where the page put it, so the canvas lines up with the real text exactly.
  // Words stay whole: a split into letters alone would let lines break mid-word.
  const split = SplitText.create(text, { type: "words,chars", aria: "none" });
  for (const char of split.chars) {
    const r = char.getBoundingClientRect();
    const m = ctx.measureText(char.textContent ?? "");
    const y = r.top - box.top + PAD + (r.height - m.fontBoundingBoxAscent - m.fontBoundingBoxDescent) / 2 + m.fontBoundingBoxAscent;
    ctx.fillText(char.textContent ?? "", r.left - box.left + PAD, y);
  }
  split.revert();
  return { mask, color: style.color };
}

/**
 * Draws the copy's text into the canvas and plays `draw` from 0 to 1, then hands over to the real
 * text. The canvas draws without the page's font smoothing, so its letters look heavier: the effect
 * never ends on them. The real text fades in while the canvas is still moving (`handoff` is the
 * share of the animation they overlap), and the canvas fades out.
 *
 * It waits for the page's fonts first, so it never draws a fallback font and then hands over to
 * different letters. Returns a function that cancels it.
 */
export function playRaster(copy: HTMLElement, { duration, easing, handoff, draw }: { duration: number; easing: string; handoff: number; draw: RasterDraw }) {
  const text = copy.querySelector<HTMLElement>("[data-text-raster]")!;
  const canvas = copy.querySelector("canvas")!;
  let cancelled = false;
  // Everything made after the fonts arrive goes in this context, so the entrance's cleanup reverts it.
  const ctx = gsap.context(() => gsap.set(text, { opacity: 0 }));
  (document.fonts?.ready ?? Promise.resolve()).then(() => {
    if (cancelled) return;
    // Without a 2D canvas (out of memory, or a canvas too large), the real text simply shows.
    if (!canvas.getContext("2d")) return ctx.revert();
    ctx.add(() => {
      const box = copy.getBoundingClientRect();
      const dpr = Math.min(2, window.devicePixelRatio || 1);
      const width = box.width + PAD * 2;
      const height = box.height + PAD * 2;
      canvas.width = width * dpr;
      canvas.height = height * dpr;
      gsap.set(canvas, { width, height, left: -PAD, top: -PAD, autoAlpha: 1 });
      const raster = rasterize(text, box, width, height, dpr);
      if (!raster) return ctx.revert();
      const { mask, color } = raster;
      const frame = draw({ canvas, mask, width, height, dpr, color, text });
      const progress = { p: 0 };
      frame(0);
      const seconds = duration / 1000;
      const overlap = Math.max(0.3, seconds * handoff);
      gsap
        .timeline({
          onComplete: () => {
            gsap.set(text, { clearProps: "opacity" });
            gsap.set(canvas, { clearProps: "all" });
          },
        })
        .to(progress, { p: 1, duration: seconds, ease: toEase(easing), onUpdate: () => frame(progress.p) })
        .to(text, { opacity: 1, duration: overlap, ease: "power1.inOut" }, seconds + 0.3 - overlap - (handoff ? 0.3 : 0))
        .to(canvas, { autoAlpha: 0, duration: overlap, ease: "power1.inOut" }, "<0.1");
    });
  });
  return () => {
    cancelled = true;
    ctx.revert();
  };
}
