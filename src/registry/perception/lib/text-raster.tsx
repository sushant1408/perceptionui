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

/**
 * The real text and the canvas over it. Put it inside the entrance's copy, whose class is `"relative block"`.
 * Kerning is off, because the canvas draws each letter alone and can't kern: with it on, letters would
 * jump at the handover. The canvas takes no space until it plays.
 */
export function RasterLayers({ children }: { children: string }) {
  return (
    <>
      <span data-text-raster="" className="block [font-kerning:none]">
        {children}
      </span>
      <canvas aria-hidden="true" className="pointer-events-none absolute hidden" />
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

/** Where an element sits in the copy in layout pixels, which transforms on the way to the screen don't change. */
function layoutOffset(el: HTMLElement, copy: HTMLElement) {
  const at = (node: HTMLElement | null) => {
    let x = 0;
    let y = 0;
    for (; node; node = node.offsetParent as HTMLElement | null) {
      x += node.offsetLeft;
      y += node.offsetTop;
    }
    return [x, y];
  };
  const [x, y] = at(el);
  const [copyX, copyY] = at(copy);
  return { x: x - copyX, y: y - copyY };
}

/** A letter as the page shows it, with the text's `text-transform` applied. */
function shown(char: HTMLElement, transform: string) {
  const letter = char.textContent ?? "";
  if (transform === "uppercase" || (transform === "capitalize" && !char.previousElementSibling)) return letter.toUpperCase();
  if (transform === "lowercase") return letter.toLowerCase();
  return letter;
}

/**
 * The copy's size in CSS pixels, and whether its box on screen matches its layout. A scaled or rotated
 * parent makes them differ: then sizes and positions come from layout, which the transform doesn't touch.
 */
function measure(copy: HTMLElement) {
  const box = copy.getBoundingClientRect();
  const flat = Math.abs(box.width - copy.offsetWidth) < 1 && Math.abs(box.height - copy.offsetHeight) < 1;
  return flat ? { box, flat, width: box.width, height: box.height } : { box, flat, width: copy.offsetWidth, height: copy.offsetHeight };
}

function rasterize(copy: HTMLElement, text: HTMLElement, { box, flat }: ReturnType<typeof measure>, width: number, height: number, dpr: number) {
  const mask = document.createElement("canvas");
  mask.width = width * dpr;
  mask.height = height * dpr;
  const ctx = mask.getContext("2d");
  if (!ctx) return null;
  ctx.scale(dpr, dpr);
  const style = getComputedStyle(text);
  // The canvas accepts only a keyword for the slant: "oblique 14deg" would void the whole font.
  const slant = style.fontStyle.startsWith("oblique") ? "oblique" : style.fontStyle === "italic" ? "italic" : "normal";
  ctx.font = `${slant} ${style.fontWeight} ${style.fontSize} ${style.fontFamily}`;
  ctx.fillStyle = style.color;
  // Each letter is drawn where the page put it, so the canvas lines up with the real text exactly.
  // Words stay whole: a split into letters alone would let lines break mid-word.
  const split = SplitText.create(text, { type: "words,chars", aria: "none" });
  for (const char of split.chars as HTMLElement[]) {
    let x: number;
    let top: number;
    let lineHeight: number;
    if (flat) {
      const r = char.getBoundingClientRect();
      x = r.left - box.left;
      top = r.top - box.top;
      lineHeight = r.height;
    } else {
      ({ x, y: top } = layoutOffset(char, copy));
      lineHeight = char.offsetHeight;
    }
    const letter = shown(char, style.textTransform);
    const m = ctx.measureText(letter);
    ctx.fillText(letter, x + PAD, top + PAD + (lineHeight - m.fontBoundingBoxAscent - m.fontBoundingBoxDescent) / 2 + m.fontBoundingBoxAscent);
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
  const release = () => {
    // A canvas keeps its pixels, and its size in layout, until it's emptied.
    canvas.width = 0;
    canvas.height = 0;
  };
  // Everything made after the fonts arrive goes in this context, so the entrance's cleanup reverts it.
  const ctx = gsap.context(() => gsap.set(text, { opacity: 0 }));
  (document.fonts?.ready ?? Promise.resolve()).then(() => {
    if (cancelled) return;
    // Without a 2D canvas (out of memory, or a canvas too large), the real text simply shows.
    if (!canvas.getContext("2d")) return ctx.revert();
    ctx.add(() => {
      const size = measure(copy);
      const dpr = Math.min(2, window.devicePixelRatio || 1);
      const width = size.width + PAD * 2;
      const height = size.height + PAD * 2;
      canvas.width = width * dpr;
      canvas.height = height * dpr;
      gsap.set(canvas, { display: "block", width, height, left: -PAD, top: -PAD, autoAlpha: 1 });
      const raster = rasterize(copy, text, size, width, height, dpr);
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
            release();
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
    // An effect may hide the text itself while it draws (Mosaic does); stopped, the text shows.
    text.style.removeProperty("opacity");
    release();
  };
}
