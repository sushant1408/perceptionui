"use client";

import { useEffect, useRef, type ComponentProps, type CSSProperties, type ElementType, type ReactNode } from "react";
import { gsap, TextCopy, useGSAP, whileVisible } from "@/registry/perception/lib/text-motion";

export type LoopBuild = (copy: HTMLElement) => gsap.core.Timeline;

export interface TextLoopingProps extends Omit<ComponentProps<"span">, "children"> {
  as?: ElementType;
  /** The `data-slot` of the component built on it. */
  slot: string;
  paused?: boolean;
  /** The text as one string. A new text rebuilds the loop. */
  text: string;
  /** What screen readers hear. */
  spoken: ReactNode;
  copyClassName?: string;
  /** The animated copy, hidden from screen readers. */
  children: ReactNode;
  /** Sits beside the copy, centered over it, where screen readers can still reach it. */
  beside?: ReactNode;
  /** Builds the repeating timeline on the copy. */
  build: LoopBuild;
  /** A change rebuilds the loop. */
  settings: unknown;
  style?: CSSProperties;
}

/**
 * The shell every text loop runs in. The loop runs only while it's on screen, not hovered and not
 * `paused`, and never under reduced motion. `data-running` on the root says which.
 */
export function TextLooping({
  as: Comp = "span",
  slot,
  paused = false,
  text,
  spoken,
  copyClassName,
  children,
  beside,
  build,
  settings,
  onPointerEnter,
  onPointerLeave,
  ...props
}: TextLoopingProps) {
  const ref = useRef<HTMLElement>(null);
  const live = useRef({ visible: false, hovered: false, paused, loop: undefined as gsap.core.Timeline | undefined });

  const sync = () => {
    const { visible, hovered, paused, loop } = live.current;
    const running = Boolean(loop) && visible && !hovered && !paused;
    loop?.paused(!running);
    ref.current?.setAttribute("data-running", String(running));
  };

  useEffect(() => {
    live.current.paused = paused;
    sync();
  });

  useGSAP(
    () => {
      const el = ref.current!;
      const copy = el.querySelector<HTMLElement>("[data-slot=text-copy]")!;
      gsap.matchMedia().add("(prefers-reduced-motion: no-preference)", () => {
        live.current.loop = build(copy);
        whileVisible(el, (visible) => {
          live.current.visible = visible;
          sync();
        });
        sync();
        return () => {
          live.current.loop = undefined;
          sync();
        };
      });
    },
    { scope: ref, dependencies: [text, JSON.stringify(settings)], revertOnUpdate: true },
  );

  const copy = (
    <TextCopy spoken={spoken} className={copyClassName}>
      {children}
    </TextCopy>
  );

  return (
    <Comp
      key={text}
      ref={ref}
      data-slot={slot}
      data-text-loop=""
      data-running="false"
      {...props}
      onPointerEnter={(event: React.PointerEvent<HTMLSpanElement>) => {
        live.current.hovered = true;
        sync();
        onPointerEnter?.(event);
      }}
      onPointerLeave={(event: React.PointerEvent<HTMLSpanElement>) => {
        live.current.hovered = false;
        sync();
        onPointerLeave?.(event);
      }}
    >
      {beside ? (
        <span className="relative inline-grid place-items-center align-middle">
          {copy}
          <span className="absolute inset-0 grid place-items-center">{beside}</span>
        </span>
      ) : (
        copy
      )}
    </Comp>
  );
}
