"use client";

import type { ComponentProps, ElementType } from "react";
import { TextEntrance } from "@/registry/perception/lib/text-entrance";
import { gsap, type Trigger } from "@/registry/perception/lib/text-motion";

export interface ScrambleTextOwnProps {
  /**
   * The element to render, such as `"h1"` or `"p"`.
   * @remarks `ElementType`
   * @defaultValue "span"
   */
  as?: ElementType;
  /**
   * When it plays. `"view"` waits until half of it is on screen, then plays once; `"mount"` plays
   * as soon as the page paints. Change the React `key` to play it again.
   * @remarks `"view" | "mount"`
   * @defaultValue "view"
   */
  trigger?: Trigger;
  /** Milliseconds before it starts. @defaultValue 0 */
  delay?: number;
  /** Milliseconds a letter scrambles before it settles. @defaultValue 500 */
  scrambleTime?: number;
  /** Milliseconds between one letter settling and the next. @defaultValue 28 */
  stagger?: number;
  /** Milliseconds between glyph changes. @defaultValue 50 */
  flicker?: number;
  /**
   * The glyphs it scrambles through. Use `font-mono` on it, so the glyphs don't change width as they flicker.
   * @remarks `"symbols" | "letters" | "binary"`
   * @defaultValue "symbols"
   */
  glyphs?: "symbols" | "letters" | "binary";
  /** The text. */
  children: string;
}

export const SCRAMBLE_TEXT_DEFAULTS = { scrambleTime: 500, stagger: 28, flicker: 50, glyphs: "symbols" } as const;

const glyphSets = {
  symbols: "!<>-_\\/[]{}=+*^?#%&$@",
  letters: "abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ",
  binary: "01",
};

type ScrambleTextProps = ScrambleTextOwnProps & Omit<ComponentProps<"span">, "children">;

/** Text where random glyphs settle into the real letters. Under reduced motion it fades in. */
export function ScrambleText({
  scrambleTime = SCRAMBLE_TEXT_DEFAULTS.scrambleTime,
  stagger = SCRAMBLE_TEXT_DEFAULTS.stagger,
  flicker = SCRAMBLE_TEXT_DEFAULTS.flicker,
  glyphs = SCRAMBLE_TEXT_DEFAULTS.glyphs,
  children,
  ...props
}: ScrambleTextProps) {
  return (
    <TextEntrance
      slot="scramble-text"
      text={children}
      spoken={children}
      settings={{ scrambleTime, stagger, flicker, glyphs }}
      play={(copy) => {
        const count = [...children].length;
        return gsap.to(copy, {
          duration: (scrambleTime + count * stagger) / 1000,
          ease: "none",
          scrambleText: { text: children, chars: glyphSets[glyphs], revealDelay: scrambleTime / 1000, speed: 50 / flicker, tweenLength: false },
        });
      }}
      {...props}
    >
      {children}
    </TextEntrance>
  );
}
