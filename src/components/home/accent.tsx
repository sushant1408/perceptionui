"use client";

import { createContext, type CSSProperties, type KeyboardEvent, type MouseEvent, type ReactNode, use, useRef, useState } from "react";
import { revealChange, useTheme } from "@/components/site/reveal";
import { Slider, SliderLabel } from "@/registry/perception/ui/slider";

type Tokens = { primary: string; hover: string; fg: string; brand: string; tint: string };
type Accent = { name: string; dark: Tokens; light: Tokens };

const INK = "oklch(0.165 0.005 125)";
const PAPER = "oklch(0.985 0.004 125)";

// Each accent keeps one hue; dark and light pick their own lightness per role, as the brand's Acid does.
const accents: Accent[] = [
  {
    name: "Acid",
    dark: { primary: "oklch(0.9 0.224 125)", hover: "oklch(0.85 0.214 125)", fg: INK, brand: "oklch(0.9 0.224 125)", tint: "oklch(0.235 0.036 125)" },
    light: { primary: "oklch(0.71 0.177 125)", hover: "oklch(0.77 0.177 125)", fg: INK, brand: "oklch(0.485 0.121 125)", tint: "oklch(0.945 0.045 125)" },
  },
  {
    name: "Vermilion",
    dark: { primary: "oklch(0.72 0.19 33)", hover: "oklch(0.77 0.17 33)", fg: INK, brand: "oklch(0.75 0.17 33)", tint: "oklch(0.26 0.06 33)" },
    light: { primary: "oklch(0.66 0.2 33)", hover: "oklch(0.71 0.18 33)", fg: INK, brand: "oklch(0.53 0.19 33)", tint: "oklch(0.95 0.03 33)" },
  },
  {
    name: "Cobalt",
    dark: { primary: "oklch(0.72 0.14 262)", hover: "oklch(0.77 0.12 262)", fg: INK, brand: "oklch(0.76 0.12 262)", tint: "oklch(0.26 0.06 262)" },
    light: { primary: "oklch(0.53 0.2 262)", hover: "oklch(0.59 0.19 262)", fg: PAPER, brand: "oklch(0.5 0.2 262)", tint: "oklch(0.95 0.025 262)" },
  },
  {
    name: "Orchid",
    dark: { primary: "oklch(0.76 0.16 330)", hover: "oklch(0.8 0.14 330)", fg: INK, brand: "oklch(0.78 0.14 330)", tint: "oklch(0.26 0.06 330)" },
    light: { primary: "oklch(0.55 0.21 330)", hover: "oklch(0.61 0.19 330)", fg: PAPER, brand: "oklch(0.5 0.2 330)", tint: "oklch(0.95 0.03 330)" },
  },
  {
    name: "Mint",
    dark: { primary: "oklch(0.86 0.14 170)", hover: "oklch(0.9 0.12 170)", fg: INK, brand: "oklch(0.86 0.14 170)", tint: "oklch(0.25 0.04 170)" },
    light: { primary: "oklch(0.72 0.13 170)", hover: "oklch(0.77 0.12 170)", fg: INK, brand: "oklch(0.5 0.1 170)", tint: "oklch(0.95 0.03 170)" },
  },
];

// Tailwind's own radius scale at 8px; the page only overrides it once the visitor moves the slider.
const DEFAULT_RADIUS = 8;

const vars = (t: Tokens) =>
  `--primary:${t.primary};--primary-hover:${t.hover};--primary-foreground:${t.fg};--brand:${t.brand};--brand-tint:${t.tint};--logo-back:${t.primary};`;

type AccentState = {
  index: number;
  radius: number;
  pick: (index: number, origin: HTMLElement, event: MouseEvent | null) => void;
  setRadius: (radius: number) => void;
};

const AccentContext = createContext<AccentState | null>(null);

function useAccent(): AccentState {
  const state = use(AccentContext);
  if (!state) throw new Error("Accent controls need an AccentProvider");
  return state;
}

/** The home page's color and corners. Not remembered: every visit starts in Acid at 8px. */
export function AccentProvider({ children }: { children: ReactNode }) {
  const [index, setIndex] = useState(0);
  const [radius, setRadius] = useState(DEFAULT_RADIUS);
  const accent = accents[index];
  const css =
    (index === 0 ? "" : `:root:not([data-theme="light"]){${vars(accent.dark)}}:root[data-theme="light"]{${vars(accent.light)}}`) +
    (radius === DEFAULT_RADIUS
      ? ""
      : `:root{--radius-sm:${radius * 0.5}px;--radius-md:${radius * 0.75}px;--radius-lg:${radius}px;--radius-xl:${radius * 1.5}px;--radius-2xl:${radius * 2}px;}`);
  const state: AccentState = {
    index,
    radius,
    pick: (next, origin, event) => {
      if (next !== index) revealChange(origin, event, () => setIndex(next));
    },
    setRadius,
  };
  return (
    <AccentContext value={state}>
      {css && <style>{css}</style>}
      {children}
    </AccentContext>
  );
}

/** The current accent's tokens in the current theme, as CSS, for copying. */
export function useAccentTokens() {
  const { index, radius } = useAccent();
  const tokens = accents[index][useTheme()];
  return `--primary: ${tokens.primary}; --radius: ${radius}px;`;
}

/** The five accents as one radio group. Arrow keys move the choice; the new color grows out of the swatch. */
export function AccentSwatches({ label = "Page color", size = "md" }: { label?: string; size?: "sm" | "md" }) {
  const { index, pick } = useAccent();
  const refs = useRef<(HTMLButtonElement | null)[]>([]);
  const onKey = (event: KeyboardEvent) => {
    const step = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[event.key];
    if (!step) return;
    event.preventDefault();
    const next = (index + step + accents.length) % accents.length;
    const el = refs.current[next];
    if (!el) return;
    el.focus();
    pick(next, el, null);
  };
  return (
    <div role="radiogroup" aria-label={label} className="-m-2 flex" onKeyDown={onKey}>
      {accents.map((accent, i) => (
        <button
          key={accent.name}
          ref={(el) => {
            refs.current[i] = el;
          }}
          type="button"
          role="radio"
          aria-checked={i === index}
          aria-label={accent.name}
          tabIndex={i === index ? 0 : -1}
          onClick={(event) => pick(i, event.currentTarget, event)}
          className="group grid size-11 touch-manipulation place-items-center rounded-full outline-1 -outline-offset-1 outline-transparent transition-[outline-color,box-shadow] duration-150 ease-out focus-visible:outline-ring focus-visible:ring-2 focus-visible:ring-ring/20"
        >
          {/* Each theme shows the swatch in its own lightness, chosen by CSS so the first paint is right. */}
          <span
            className={`${size === "sm" ? "size-5" : "size-7"} rounded-full bg-(--swatch-dark) transition-[box-shadow,scale] duration-150 ease-out group-active:scale-[0.94] group-aria-checked:shadow-[0_0_0_2px_var(--color-background),0_0_0_4px_var(--color-foreground)] [[data-theme=light]_&]:bg-(--swatch-light)`}
            style={{ "--swatch-dark": accent.dark.primary, "--swatch-light": accent.light.primary } as CSSProperties}
          />
        </button>
      ))}
    </div>
  );
}

/** Rounds every corner on the page, from square to 14px. */
export function CornerSlider() {
  const { radius, setRadius } = useAccent();
  return (
    <Slider value={radius} min={0} max={14} onValueChange={(value) => setRadius(Array.isArray(value) ? value[0] : value)} locale="en-US">
      <div className="flex items-center justify-between">
        <SliderLabel>Corners</SliderLabel>
        <span className="text-sm text-muted-foreground tabular-nums">{radius}px</span>
      </div>
    </Slider>
  );
}
