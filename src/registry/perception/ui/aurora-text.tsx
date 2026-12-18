"use client";

import type { ComponentProps, CSSProperties, ElementType } from "react";
import { TextLooping } from "@/registry/perception/lib/text-looping";
import { gsap } from "@/registry/perception/lib/text-motion";

export interface AuroraTextOwnProps {
  /**
   * The element to render, such as `"h1"` or `"p"`.
   * @remarks `ElementType`
   * @defaultValue "span"
   */
  as?: ElementType;
  /** Stops the loop. Wire it to a pause control when the loop sits beside text people read. @defaultValue false */
  paused?: boolean;
  /** Milliseconds the color takes to drift once across the text, from 2000 to 20000. @defaultValue 9000 */
  period?: number;
  /** The direction the color drifts in, in degrees, from 0 to 180. @defaultValue 100 */
  angle?: number;
  /**
   * The color that drifts through the letters: any CSS color. Pass your brand color, because a
   * black-and-white theme's primary makes the effect faint.
   * @defaultValue "var(--primary)"
   */
  color?: string;
  /** The text. */
  children: string;
}

export const AURORA_TEXT_DEFAULTS = { period: 9000, angle: 100, color: "var(--primary)" } as const;

type AuroraTextProps = AuroraTextOwnProps & Omit<ComponentProps<"span">, "children">;

/**
 * Text that a color drifts slowly through, laid over the text's own color. It stops while hovered,
 * off-screen or `paused`, and shows plain text under reduced motion.
 */
export function AuroraText({ period = AURORA_TEXT_DEFAULTS.period, angle = AURORA_TEXT_DEFAULTS.angle, color = AURORA_TEXT_DEFAULTS.color, children, style, ...props }: AuroraTextProps) {
  return (
    <TextLooping
      slot="aurora-text"
      text={children}
      spoken={children}
      settings={{ period }}
      style={{ "--text-aurora": color, ...style } as CSSProperties}
      build={(copy) => {
        const glow = copy.querySelector("[data-text-aurora]");
        gsap.set(glow, { opacity: 1 });
        return gsap.timeline({ repeat: -1 }).fromTo(glow, { backgroundPosition: "0% 50%" }, { backgroundPosition: "-200% 50%", duration: period / 1000, ease: "none" });
      }}
      {...props}
    >
      <span className="inline-grid">
        <span className="[grid-area:1/1]">{children}</span>
        {/* The color lies over the real text, so the text keeps its own color through a theme switch. */}
        <span
          data-text-aurora=""
          className="[grid-area:1/1] bg-clip-text text-transparent opacity-0 [background-size:200%_100%]"
          style={{
            backgroundImage: `linear-gradient(${angle}deg, transparent 15%, var(--text-aurora) 30%, transparent 45%, transparent 65%, var(--text-aurora) 80%, transparent 95%)`,
          }}
        >
          {children}
        </span>
      </span>
    </TextLooping>
  );
}
