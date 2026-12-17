"use client";

import { TEXT_REVEAL_DEFAULTS, TextReveal, type TextRevealEffect } from "@/registry/perception/ui/text-reveal";
import { unless } from "./code";
import type { Control, ControlValues, ControlsDef } from "./types";

const effects: TextRevealEffect[] = ["rise", "mask", "blur", "wipe", "pop", "converge", "flip", "random", "split", "type", "scramble", "mark"];

type Setting = [prop: string, label: string, min: number, max: number, step: number];

/** Each effect's sliders, the ones its prototype tile had. Defaults come from TEXT_REVEAL_DEFAULTS. */
const sliders: Record<TextRevealEffect, Setting[]> = {
  rise: [["duration", "Duration", 50, 2000, 10], ["stagger", "Stagger", 0, 150, 1], ["distance", "Distance", 0, 48, 1]],
  mask: [["duration", "Duration", 50, 2000, 10], ["stagger", "Stagger", 0, 300, 1]],
  blur: [["duration", "Duration", 50, 2000, 10], ["stagger", "Stagger", 0, 300, 1], ["blur", "Blur", 0, 24, 1]],
  wipe: [["duration", "Duration", 50, 3000, 10], ["softness", "Edge softness", 0, 60, 1]],
  pop: [["duration", "Duration", 50, 1500, 10], ["stagger", "Stagger", 0, 150, 1], ["bounce", "Bounce", 0, 0.7, 0.05], ["fromScale", "Start scale", 0, 0.9, 0.05]],
  converge: [["duration", "Duration", 50, 2000, 10], ["spread", "Spread", 0, 1.5, 0.05]],
  flip: [["duration", "Duration", 50, 2000, 10], ["stagger", "Stagger", 0, 150, 1], ["angle", "Start angle", 20, 120, 5]],
  random: [["duration", "Duration", 50, 2000, 10], ["spread", "Spread", 0, 2000, 10], ["blur", "Blur", 0, 16, 1]],
  split: [["duration", "Duration", 50, 2000, 10], ["distance", "Distance", 0, 200, 4], ["secondDelay", "Second half delay", 0, 400, 10]],
  type: [["speed", "Letters per second", 4, 80, 1], ["variance", "Human variance", 0, 1, 0.05], ["punctuationPause", "Punctuation pause", 1, 8, 0.5]],
  scramble: [["scrambleTime", "Scramble time", 100, 2000, 20], ["stagger", "Stagger", 0, 150, 1], ["flicker", "Flicker every", 20, 200, 5]],
  mark: [["duration", "Duration", 50, 2000, 10], ["delay", "Delay", 0, 1500, 10]],
};

const selects: Partial<Record<TextRevealEffect, [prop: string, label: string, options: string[]][]>> = {
  type: [["caret", "Caret", ["bar", "block", "none"]]],
  scramble: [["glyphs", "Glyphs", ["symbols", "letters", "binary"]]],
  mark: [["markStyle", "Style", ["highlight", "underline", "strike"]]],
};

// Each control's key is effect + prop, so two effects' durations keep their own value and default.
const key = (effect: TextRevealEffect, prop: string) => `${effect}.${prop}`;

const perEffect: Control[] = effects.flatMap((effect) => {
  const when = (values: ControlValues) => values.effect === effect;
  const defaults = TEXT_REVEAL_DEFAULTS[effect] as Record<string, number | string>;
  return [
    ...sliders[effect].map(
      ([prop, label, min, max, step]): Control => ({
        kind: "slider",
        prop: key(effect, prop),
        label,
        min,
        max,
        step,
        default: defaults[prop] as number,
        when,
        code: [{ tag: "TextReveal", prop }],
      }),
    ),
    ...(selects[effect] ?? []).map(
      ([prop, label, options]): Control => ({
        kind: "select",
        prop: key(effect, prop),
        label,
        options,
        default: defaults[prop] as string,
        when,
        code: [{ tag: "TextReveal", prop }],
      }),
    ),
  ];
});

const allControls: Control[] = [
  { kind: "select", prop: "effect", label: "Effect", options: effects, default: "rise", code: [{ tag: "TextReveal", value: unless("rise") }] },
  ...perEffect,
];

/** The chosen effect's props that differ from its defaults. */
function changed(values: ControlValues) {
  const effect = values.effect as TextRevealEffect;
  const out: Record<string, number | string> = {};
  for (const control of perEffect) {
    if (!control.prop.startsWith(`${effect}.`)) continue;
    const value = values[control.prop];
    if (value !== control.default) out[control.prop.slice(effect.length + 1)] = value as number | string;
  }
  return out;
}

/** The headline demo with the panel's effect and settings. At defaults it renders exactly `text-reveal-demo.tsx`. */
export const textRevealControls: ControlsDef = {
  controls: allControls,
  render: (values) => {
    const effect = values.effect as TextRevealEffect;
    // A new key replays the entrance whenever a setting changes.
    return (
      <TextReveal
        key={JSON.stringify(values)}
        as="h2"
        effect={effect === "rise" ? undefined : effect}
        className="max-w-xl text-center text-3xl font-semibold tracking-[-0.03em] text-balance sm:text-4xl"
        {...changed(values)}
      >
        Components that refuse to be boring.
      </TextReveal>
    );
  },
};
