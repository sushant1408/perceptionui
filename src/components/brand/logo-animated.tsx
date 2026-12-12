"use client";

import { useEffect, useId, useRef } from "react";
import { LOGO } from "@/components/brand/logo-geometry";

const EASE_OUT = "cubic-bezier(0.32, 0.72, 0, 1)";
const PARALLAX = { front: 2.5, back: -2 }; // viewBox units at the cursor's furthest reach

type LogoAnimatedProps = { size?: number; className?: string };

type PointerState = { finePointer: boolean; reducedMotion: boolean; onScreen: boolean };

/** Parallax listens only for a hovering pointer, with motion allowed, while the mark is visible. */
export function shouldTrackPointer({ finePointer, reducedMotion, onScreen }: PointerState): boolean {
  return finePointer && !reducedMotion && onScreen;
}

/**
 * The hero mark, acting out notice → organize → interpret: the back layer arrives,
 * the front stacks on it, then the window opens onto the color. The entrance is CSS
 * (see globals.css, `data-logo-enter`) so it begins at first paint. Afterwards the layers
 * drift against each other with the cursor. Decorative; with reduced motion it simply rests.
 */
export function LogoAnimated({ size = 160, className }: LogoAnimatedProps) {
  const maskId = `logo-window-${useId()}`;
  const svgRef = useRef<SVGSVGElement>(null);
  const backRef = useRef<SVGGElement>(null);
  const frontRef = useRef<SVGGElement>(null);

  useEffect(() => {
    const svg = svgRef.current;
    const back = backRef.current;
    const front = frontRef.current;
    if (!svg || !back || !front) return;

    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
    const finePointer = window.matchMedia("(hover: hover) and (pointer: fine)");

    const drift = (layer: SVGGElement, x: number, y: number, ms: number) => {
      layer.style.transition = `transform ${ms}ms ${EASE_OUT}`;
      layer.style.transform = x || y ? `translate(${x}px, ${y}px)` : "";
    };
    const clamp = (v: number) => Math.max(-1, Math.min(1, v));
    const onMove = (event: PointerEvent) => {
      const box = svg.getBoundingClientRect();
      // Normalized so the cursor at one mark-width away reaches full strength.
      const nx = clamp((event.clientX - (box.left + box.width / 2)) / box.width);
      const ny = clamp((event.clientY - (box.top + box.height / 2)) / box.height);
      drift(front, nx * PARALLAX.front, ny * PARALLAX.front, 300);
      drift(back, nx * PARALLAX.back, ny * PARALLAX.back, 300);
    };
    const onLeave = () => {
      drift(front, 0, 0, 500);
      drift(back, 0, 0, 500);
    };

    let listening = false;
    let onScreen = false;
    const sync = () => {
      const wanted = shouldTrackPointer({
        finePointer: finePointer.matches,
        reducedMotion: reducedMotion.matches,
        onScreen,
      });
      if (wanted === listening) return;
      listening = wanted;
      if (wanted) {
        window.addEventListener("pointermove", onMove);
        document.documentElement.addEventListener("pointerleave", onLeave);
      } else {
        window.removeEventListener("pointermove", onMove);
        document.documentElement.removeEventListener("pointerleave", onLeave);
        for (const layer of [front, back]) {
          layer.style.transition = "";
          layer.style.transform = "";
        }
      }
    };

    // Stop measuring the mark on every pointer move once the hero has scrolled away.
    const visibility = new IntersectionObserver(([entry]) => {
      onScreen = entry.isIntersecting;
      sync();
    });
    visibility.observe(svg);
    reducedMotion.addEventListener("change", sync);
    finePointer.addEventListener("change", sync);
    return () => {
      visibility.disconnect();
      reducedMotion.removeEventListener("change", sync);
      finePointer.removeEventListener("change", sync);
      window.removeEventListener("pointermove", onMove);
      document.documentElement.removeEventListener("pointerleave", onLeave);
    };
  }, []);

  const { size: s, radius: r, window: w } = LOGO;
  return (
    <svg
      ref={svgRef}
      width={size}
      height={size}
      viewBox={LOGO.viewBox}
      className={`overflow-visible ${className ?? ""}`}
      aria-hidden="true"
    >
      <defs>
        <mask id={maskId} maskUnits="userSpaceOnUse" x="-20" y="-20" width="140" height="140">
          <rect x="-20" y="-20" width="140" height="140" fill="white" />
          <circle
            data-logo-enter="window"
            cx={w.cx}
            cy={w.cy}
            r={w.r}
            fill="black"
            style={{ transformBox: "fill-box", transformOrigin: "center" }}
          />
        </mask>
      </defs>
      {/* Entrance (data-logo-enter) and parallax (ref) sit on separate groups so their transforms never fight. */}
      <g ref={backRef}>
        <g data-logo-enter="back">
          <rect x={LOGO.back.x} y={LOGO.back.y} width={s} height={s} rx={r} fill="var(--color-logo-back)" />
        </g>
      </g>
      {/* The mask sits on this still wrapper, so parallax slides the layer under a window that stays put. */}
      <g mask={`url(#${maskId})`}>
        <g ref={frontRef}>
          <g data-logo-enter="front">
            <rect x={LOGO.front.x} y={LOGO.front.y} width={s} height={s} rx={r} fill="var(--color-logo-front)" />
          </g>
        </g>
      </g>
    </svg>
  );
}
