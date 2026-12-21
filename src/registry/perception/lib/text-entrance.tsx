"use client";

import { useRef, type ComponentProps, type ElementType, type ReactNode } from "react";
import { gsap, onView, REDUCED, TextCopy, TextNoScript, useGSAP, type Trigger } from "@/registry/perception/lib/text-motion";

/** Plays an entrance on the animated copy. Return the animation, or a cleanup for anything it added. */
export type EntrancePlay = (copy: HTMLElement) => gsap.core.Animation | (() => void) | void;

export interface TextEntranceProps extends Omit<ComponentProps<"span">, "children"> {
  /** The element to render. */
  as?: ElementType;
  /** The component's `data-slot`. */
  slot: string;
  trigger?: Trigger;
  /** Milliseconds before it plays. */
  delay?: number;
  /** The plain text, which keys the element so new text plays again from the start. */
  text: string;
  /** What screen readers hear. */
  spoken: ReactNode;
  copyClassName?: string;
  /** The copy that animates. */
  children: ReactNode;
  play: EntrancePlay;
  /** The settings `play` reads, so a change plays it again. */
  settings: unknown;
}

/**
 * The shell every entrance shares. The server renders the text hidden, and the entrance plays when
 * it's triggered. Under reduced motion it fades in over 0.2s instead, and without JavaScript the
 * text simply shows.
 */
export function TextEntrance({ as: Comp = "span", slot, trigger = "view", delay = 0, text, spoken, copyClassName, children, play, settings, style, ...props }: TextEntranceProps) {
  const ref = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const el = ref.current!;
      const copy = el.querySelector<HTMLElement>("[data-slot=text-copy]")!;
      gsap.matchMedia().add({ still: REDUCED, moving: "(prefers-reduced-motion: no-preference)" }, (context) => {
        let cleanup: (() => void) | void;
        const start = () => {
          el.removeAttribute("data-text-hidden");
          gsap.set(el, { opacity: 1 });
          const result = play(copy);
          if (typeof result === "function") cleanup = result;
        };
        onView(el, trigger, () => {
          if (context.conditions?.still) {
            el.removeAttribute("data-text-hidden");
            gsap.to(el, { opacity: 1, duration: 0.2, ease: "power1.out", delay: delay / 1000 });
          } else if (delay > 0) gsap.delayedCall(delay / 1000, start);
          else start();
        });
        return () => cleanup?.();
      });
    },
    { scope: ref, dependencies: [text, trigger, delay, JSON.stringify(settings)], revertOnUpdate: true },
  );

  return (
    <Comp key={text} ref={ref} data-slot={slot} data-text-hidden="" style={{ opacity: 0, ...style }} {...props}>
      <TextCopy spoken={spoken} className={copyClassName}>
        {children}
      </TextCopy>
      <TextNoScript />
    </Comp>
  );
}
