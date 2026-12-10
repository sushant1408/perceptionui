"use client";

import { useEffect, useId, useRef } from "react";
import { LOGO } from "@/components/brand/logo-geometry";

const EASE_OUT = "cubic-bezier(0.32, 0.72, 0, 1)";
const SPRING = "cubic-bezier(0.34, 1.56, 0.64, 1)";
const TRAVEL = 12; // viewBox units of diagonal travel on entrance
const PARALLAX = { front: 2.5, back: -2 }; // viewBox units at the cursor's furthest reach

type LogoAnimatedProps = { size?: number; className?: string };

/**
 * The hero mark, acting out notice → organize → interpret: the back layer arrives,
 * the front stacks on it, then the window opens onto the color. Afterwards the layers
 * drift against each other with the cursor. Decorative; with reduced motion it simply rests.
 */
export function LogoAnimated({ size = 160, className }: LogoAnimatedProps) {
  const maskId = `logo-window-${useId()}`;
  const svgRef = useRef<SVGSVGElement>(null);
  const backRef = useRef<SVGGElement>(null);
  const frontRef = useRef<SVGGElement>(null);
  const windowRef = useRef<SVGCircleElement>(null);

  useEffect(() => {
    const svg = svgRef.current;
    const back = backRef.current;
    const front = frontRef.current;
    const hole = windowRef.current;
    if (!svg || !back || !front || !hole) return;

    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
    const finePointer = window.matchMedia("(hover: hover) and (pointer: fine)");
    let teardown = () => {};

    function setup(withEntrance: boolean) {
      teardown();
      if (reducedMotion.matches) {
        teardown = () => {};
        return;
      }

      const animations: Animation[] = [];
      if (withEntrance) {
        const arrive = (layer: SVGGElement, dx: number, dy: number, delay: number) =>
          animations.push(
            layer.animate(
              [
                { transform: `translate(${dx}px, ${dy}px)`, opacity: 0 },
                { transform: "translate(0, 0)", opacity: 1 },
              ],
              { duration: 650, delay, easing: EASE_OUT, fill: "backwards" },
            ),
          );
        arrive(back!, TRAVEL, -TRAVEL, 150);
        arrive(front!, -TRAVEL, TRAVEL, 330);
        animations.push(
          hole!.animate([{ transform: "scale(0.15)" }, { transform: "scale(1)" }], {
            duration: 550,
            delay: 850,
            easing: SPRING,
            fill: "backwards",
          }),
        );
      }

      const drift = (layer: SVGGElement, x: number, y: number, ms: number) => {
        layer.style.transition = `transform ${ms}ms ${EASE_OUT}`;
        layer.style.transform = x || y ? `translate(${x}px, ${y}px)` : "";
      };
      const clamp = (v: number) => Math.max(-1, Math.min(1, v));
      const onMove = (event: PointerEvent) => {
        const box = svg!.getBoundingClientRect();
        // Normalized so the cursor at one mark-width away reaches full strength.
        const nx = clamp((event.clientX - (box.left + box.width / 2)) / box.width);
        const ny = clamp((event.clientY - (box.top + box.height / 2)) / box.height);
        drift(front!, nx * PARALLAX.front, ny * PARALLAX.front, 300);
        drift(back!, nx * PARALLAX.back, ny * PARALLAX.back, 300);
      };
      const onLeave = () => {
        drift(front!, 0, 0, 500);
        drift(back!, 0, 0, 500);
      };
      const parallax = finePointer.matches;
      if (parallax) {
        window.addEventListener("pointermove", onMove);
        document.documentElement.addEventListener("pointerleave", onLeave);
      }

      teardown = () => {
        animations.forEach((animation) => animation.cancel());
        if (parallax) {
          window.removeEventListener("pointermove", onMove);
          document.documentElement.removeEventListener("pointerleave", onLeave);
        }
        for (const layer of [front!, back!]) {
          layer.style.transition = "";
          layer.style.transform = "";
        }
      };
    }

    setup(true);
    // Settings changing mid-visit never replay the entrance; they only switch parallax on or off.
    const onPreferenceChange = () => setup(false);
    reducedMotion.addEventListener("change", onPreferenceChange);
    finePointer.addEventListener("change", onPreferenceChange);
    return () => {
      teardown();
      reducedMotion.removeEventListener("change", onPreferenceChange);
      finePointer.removeEventListener("change", onPreferenceChange);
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
            ref={windowRef}
            cx={w.cx}
            cy={w.cy}
            r={w.r}
            fill="black"
            style={{ transformBox: "fill-box", transformOrigin: "center" }}
          />
        </mask>
      </defs>
      <g ref={backRef}>
        <rect x={LOGO.back.x} y={LOGO.back.y} width={s} height={s} rx={r} fill="var(--color-logo-back)" />
      </g>
      {/* The mask sits on this still wrapper, so parallax slides the layer under a window that stays put. */}
      <g mask={`url(#${maskId})`}>
        <g ref={frontRef}>
          <rect x={LOGO.front.x} y={LOGO.front.y} width={s} height={s} rx={r} fill="var(--color-logo-front)" />
        </g>
      </g>
    </svg>
  );
}
