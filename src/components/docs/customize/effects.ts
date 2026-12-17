import { unless } from "./code";
import type { Control, ControlValues } from "./types";

export type Slider = [prop: string, label: string, min: number, max: number, step: number];
export type Choice = [prop: string, label: string, options: string[]];

/**
 * Controls for a component with an `effect` prop: an effect select, then each effect's own
 * sliders and selects, shown only while that effect is chosen. Each control's key is
 * `<effect>.<prop>`, so two effects keep their own value and default for the same prop.
 */
export function effectControls<E extends string>({
  tag,
  effects,
  defaults,
  sliders,
  selects = {},
}: {
  tag: string;
  effects: readonly E[];
  defaults: Record<E, object>;
  sliders: Partial<Record<E, Slider[]>>;
  selects?: Partial<Record<E, Choice[]>>;
}) {
  const perEffect: Control[] = effects.flatMap((effect) => {
    const when = (values: ControlValues) => values.effect === effect;
    const own = defaults[effect] as Record<string, number | string>;
    return [
      ...(sliders[effect] ?? []).map(
        ([prop, label, min, max, step]): Control => ({
          kind: "slider",
          prop: `${effect}.${prop}`,
          label,
          min,
          max,
          step,
          default: own[prop] as number,
          when,
          code: [{ tag, prop }],
        }),
      ),
      ...(selects[effect] ?? []).map(
        ([prop, label, options]): Control => ({
          kind: "select",
          prop: `${effect}.${prop}`,
          label,
          options,
          default: own[prop] as string,
          when,
          code: [{ tag, prop }],
        }),
      ),
    ];
  });

  const controls: Control[] = [
    { kind: "select", prop: "effect", label: "Effect", options: effects, default: effects[0], code: [{ tag, value: unless(effects[0]) }] },
    ...perEffect,
  ];

  /** The chosen effect, or undefined for the default, and its props that differ from their defaults. */
  const chosen = (values: ControlValues) => {
    const effect = values.effect as E;
    const props: Record<string, number | string> = {};
    for (const control of perEffect) {
      if (!control.prop.startsWith(`${effect}.`)) continue;
      const value = values[control.prop];
      if (value !== control.default) props[control.prop.slice(effect.length + 1)] = value as number | string;
    }
    return { effect: effect === effects[0] ? undefined : effect, props };
  };

  return { controls, chosen };
}
