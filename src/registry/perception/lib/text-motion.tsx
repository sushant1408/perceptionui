"use client";

import { useGSAP } from "@gsap/react";
import gsap from "gsap";
import { CustomEase } from "gsap/CustomEase";
import { ScrambleTextPlugin } from "gsap/ScrambleTextPlugin";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { SplitText } from "gsap/SplitText";
import { TextPlugin } from "gsap/TextPlugin";
import type { ReactNode } from "react";

if (typeof window !== "undefined") gsap.registerPlugin(useGSAP, SplitText, ScrollTrigger, TextPlugin, ScrambleTextPlugin, CustomEase);

export { gsap, ScrollTrigger, SplitText, useGSAP };

export const REDUCED = "(prefers-reduced-motion: reduce)";

const customEases = new Map<string, string>();

/** A GSAP ease name as is, or a CSS `cubic-bezier()` turned into a GSAP ease. */
export function toEase(easing: string): string {
  const bezier = /^cubic-bezier\(([^)]+)\)$/.exec(easing.trim());
  if (!bezier) return easing;
  const points = bezier[1].split(",").map((n) => Number(n.trim()));
  const key = points.join(",");
  let name = customEases.get(key);
  if (!name) {
    name = `text-${customEases.size}`;
    CustomEase.create(name, `M0,0 C${points[0]},${points[1]} ${points[2]},${points[3]} 1,1`);
    customEases.set(key, name);
  }
  return name;
}

/** GSAP has no springs: no bounce settles without overshoot, more bounce overshoots further. */
export function bounceEase(bounce: number): string {
  return bounce > 0 ? `back.out(${Math.round((1 + bounce * 3) * 100) / 100})` : "expo.out";
}

/**
 * `"mount"` plays now. `"view"` plays once, when the element's top reaches the middle of the screen
 * or half of it is in view, whichever comes first.
 */
export function onView(el: Element, trigger: Trigger, play: () => void): void {
  if (trigger === "mount") return play();
  const triggers: ScrollTrigger[] = [];
  let played = false;
  const onEnter = () => {
    if (played) return;
    played = true;
    triggers.forEach((t) => t.kill());
    play();
  };
  for (const start of ["top 50%", "center bottom"])
    triggers.push(ScrollTrigger.create({ trigger: el, start, once: true, onEnter }));
}

/** Calls `onChange` with true when any part of `el` comes on screen, and false when none of it is. */
export function whileVisible(el: Element, onChange: (visible: boolean) => void): ScrollTrigger {
  return ScrollTrigger.create({ trigger: el, start: "top bottom", end: "bottom top", onToggle: (self) => onChange(self.isActive) });
}

export type Trigger = "view" | "mount";

/** The named curves from the docs, as CSS easing values. */
export const textEasing = {
  out: "cubic-bezier(0.32, 0.72, 0, 1)",
  outQuart: "cubic-bezier(0.25, 1, 0.5, 1)",
  outExpo: "cubic-bezier(0.16, 1, 0.3, 1)",
  inOut: "cubic-bezier(0.65, 0, 0.35, 1)",
} as const;

const noScriptCss = "[data-text-hidden]{opacity:1!important}";

/** Without JavaScript no entrance ever starts, so this shows the text as it ends. */
export function TextNoScript() {
  return (
    <noscript>
      <style>{noScriptCss}</style>
    </noscript>
  );
}

/** The text once for screen readers, and the copy that animates, hidden from them. */
export function TextCopy({ spoken, className, children }: { spoken: ReactNode; className?: string; children: ReactNode }) {
  return (
    <>
      <span className="sr-only">{spoken}</span>
      <span aria-hidden="true" data-slot="text-copy" className={className}>
        {children}
      </span>
    </>
  );
}
