"use client";

import { Field as BaseField } from "@base-ui/react/field";
import { Slider as BaseSlider } from "@base-ui/react/slider";
import {
  type ChangeEvent,
  type ComponentProps,
  createContext,
  type KeyboardEvent,
  type PointerEvent,
  useContext,
  useRef,
  useState,
} from "react";
import {
  type Format,
  formatColor,
  formatGradient,
  type Gradient,
  type GradientType,
  type Hsva,
  isGradient,
  type Oklch,
  parseColor,
  parseGradient,
  seedGradient,
  toOklch,
} from "@/registry/perception/lib/color";
import { cn } from "@/registry/perception/lib/utils";

export type ColorPickerMode = "solid" | "gradient";

/** What `onValueChange` reports beside the string: the color in OKLCH, or the gradient with OKLCH stops. */
export type ColorPickerDetails =
  | { mode: "solid"; color: Oklch }
  | { mode: "gradient"; gradient: { type: GradientType; angle: number; stops: { color: Oklch; position: number }[] } };

export interface ColorPickerOwnProps {
  /** The color or gradient as a CSS string, when you control it. */
  value?: string;
  /**
   * The color or gradient to start with.
   * @defaultValue "#000000"
   */
  defaultValue?: string;
  /** Called on every change, each frame of a drag included, with the value in the current format. */
  onValueChange?: (value: string, details: ColorPickerDetails) => void;
  /** Called once a drag or an edit ends: the moment to save. */
  onValueCommit?: (value: string) => void;
  /** The format the value is written in, when you control it. */
  format?: Format;
  /**
   * The format to start in.
   * @remarks `"hex" | "rgb" | "hsl" | "oklch"`
   * @defaultValue "hex"
   */
  defaultFormat?: Format;
  onFormatChange?: (format: Format) => void;
  /**
   * Allows transparency. When false the value is always opaque and `ColorPickerAlpha` renders nothing.
   * @defaultValue true
   */
  alpha?: boolean;
  /**
   * Which tabs exist, in order: `["solid"]`, `["gradient"]` or both.
   * @defaultValue ["solid"]
   */
  modes?: ColorPickerMode[];
  /** Disables every part. */
  disabled?: boolean;
  /** Submits the value in the current format with a form. */
  name?: string;
}

type State = { mode: ColorPickerMode; solid: Hsva; gradient: Gradient | null; selected: number };

type ColorPickerContextValue = {
  mode: ColorPickerMode;
  modes: ColorPickerMode[];
  format: Format;
  alpha: boolean;
  disabled: boolean;
  value: string;
  /** The color the shared parts edit: the solid color, or the selected stop. */
  active: Hsva;
  setActive: (color: Hsva, options?: { commit?: boolean }) => void;
  setFormat: (format: Format) => void;
  setMode: (mode: ColorPickerMode) => void;
  gradient: Gradient | null;
  selected: number;
  setGradient: (gradient: Gradient, options?: { commit?: boolean; selected?: number }) => void;
  setSelected: (id: number) => void;
  commit: () => void;
};

const ColorPickerContext = createContext<ColorPickerContextValue | null>(null);

function useColorPicker() {
  const context = useContext(ColorPickerContext);
  if (!context) throw new Error("Color Picker parts must be inside a ColorPicker.");
  return context;
}

function warn(value: string) {
  if (process.env.NODE_ENV !== "production") console.warn(`ColorPicker: "${value}" isn't a color or gradient it can show, so it was ignored.`);
}

/** The state a value describes, or undefined when the picker can't show it. Grays keep `previous`'s hue. */
function stateFrom(value: string, modes: ColorPickerMode[], previous?: State): State | undefined {
  if (isGradient(value)) {
    const gradient = modes.includes("gradient") ? parseGradient(value) : undefined;
    if (!gradient) return undefined;
    return { mode: "gradient", solid: previous?.solid ?? gradient.stops[0].color, gradient, selected: gradient.stops[0].id };
  }
  const color = parseColor(value, previous?.mode === "solid" ? previous.solid : previous?.solid);
  if (!color) return undefined;
  if (!modes.includes("solid")) {
    const gradient = seedGradient(color);
    return { mode: "gradient", solid: color, gradient, selected: gradient.stops[0].id };
  }
  return { mode: "solid", solid: color, gradient: previous?.gradient ?? null, selected: previous?.selected ?? 0 };
}

function initialState(value: string, modes: ColorPickerMode[]): State {
  const state = stateFrom(value, modes);
  if (state) return state;
  warn(value);
  return stateFrom("#000000", modes)!;
}

function valueOf(state: State, format: Format, alpha: boolean) {
  return state.mode === "gradient" && state.gradient
    ? formatGradient(state.gradient, format, { alpha })
    : formatColor(state.solid, format, { alpha });
}

function detailsOf(state: State, alpha: boolean): ColorPickerDetails {
  const opaque = (color: Hsva) => toOklch(alpha ? color : { ...color, alpha: 1 });
  if (state.mode === "gradient" && state.gradient) {
    const { type, angle, stops } = state.gradient;
    return {
      mode: "gradient",
      gradient: {
        type,
        angle,
        stops: [...stops].sort((a, b) => a.position - b.position).map((stop) => ({ color: opaque(stop.color), position: stop.position })),
      },
    };
  }
  return { mode: "solid", color: opaque(state.solid) };
}

/** Holds the color or gradient and the format, and lays out its parts in a column. */
function ColorPicker({
  value,
  defaultValue = "#000000",
  onValueChange,
  onValueCommit,
  format: formatProp,
  defaultFormat = "hex",
  onFormatChange,
  alpha = true,
  modes = ["solid"],
  disabled = false,
  name,
  className,
  children,
  ...props
}: ColorPickerOwnProps & Omit<ComponentProps<"div">, "defaultValue" | "onChange">) {
  const [state, setState] = useState<State>(() => initialState(value ?? defaultValue, modes));
  const [ownFormat, setOwnFormat] = useState<Format>(defaultFormat);
  const format = formatProp ?? ownFormat;
  // The last value this picker reported. A controlled parent passing it back is an echo, not a change, so a
  // drag never re-reads a rounded string and the thumbs never drift.
  const [reported, setReported] = useState(value);
  const [seenValue, setSeenValue] = useState(value);

  if (value !== undefined && value !== seenValue) {
    setSeenValue(value);
    if (value !== reported) {
      const next = stateFrom(value, modes, state);
      if (next) setState(next);
      else warn(value);
      setReported(value);
    }
  }

  const current = valueOf(state, format, alpha);

  const update = (next: State, options?: { commit?: boolean; format?: Format }) => {
    setState(next);
    const written = valueOf(next, options?.format ?? format, alpha);
    setReported(written);
    onValueChange?.(written, detailsOf(next, alpha));
    if (options?.commit) onValueCommit?.(written);
  };

  const active = state.mode === "gradient" && state.gradient
    ? (state.gradient.stops.find((stop) => stop.id === state.selected) ?? state.gradient.stops[0]).color
    : state.solid;

  const context: ColorPickerContextValue = {
    mode: state.mode,
    modes,
    format,
    alpha,
    disabled,
    value: current,
    active,
    setActive: (color, options) => {
      if (state.mode === "gradient" && state.gradient) {
        const id = state.gradient.stops.some((stop) => stop.id === state.selected) ? state.selected : state.gradient.stops[0].id;
        const stops = state.gradient.stops.map((stop) => (stop.id === id ? { ...stop, color } : stop));
        update({ ...state, gradient: { ...state.gradient, stops } }, options);
      } else update({ ...state, solid: color }, options);
    },
    setFormat: (next) => {
      if (formatProp === undefined) setOwnFormat(next);
      onFormatChange?.(next);
      update(state, { commit: true, format: next });
    },
    setMode: (mode) => {
      if (mode === state.mode) return;
      if (mode === "gradient" && !state.gradient) {
        const gradient = seedGradient(state.solid);
        update({ ...state, mode, gradient, selected: gradient.stops[0].id }, { commit: true });
      } else update({ ...state, mode }, { commit: true });
    },
    gradient: state.gradient,
    selected: state.selected,
    setGradient: (gradient, options) => update({ ...state, gradient, selected: options?.selected ?? state.selected }, options),
    setSelected: (selected) => setState({ ...state, selected }),
    commit: () => onValueCommit?.(current),
  };

  return (
    <ColorPickerContext.Provider value={context}>
      <div
        data-slot="color-picker"
        data-disabled={disabled || undefined}
        className={cn("flex w-66 flex-col gap-3", className)}
        {...props}
      >
        {children}
        {name ? <input type="hidden" name={name} value={current} disabled={disabled} /> : null}
      </div>
    </ColorPickerContext.Provider>
  );
}

/** The 8px checkerboard transparency is shown over. */
const checker =
  "bg-[conic-gradient(oklch(0.85_0_0)_0_25%,oklch(1_0_0)_0_50%,oklch(0.85_0_0)_0_75%,oklch(1_0_0)_0)] bg-[length:8px_8px]";
const hairline = "shadow-[inset_0_0_0_1px_oklch(0_0_0/0.1)] dark:shadow-[inset_0_0_0_1px_oklch(1_0_0/0.1)]";
const thumbLook =
  "size-4 rounded-full border-2 border-white shadow-[0_0_0_1px_oklch(0_0_0/0.25),0_1px_3px_oklch(0_0_0/0.3)]";

const opaqueHex = (color: Hsva) => formatColor(color, "hex", { alpha: false });
const pct = (n: number) => Math.round(n * 100);

/**
 * Saturation left to right and brightness bottom to top, at the current hue. Drag it, or Tab to its two
 * range inputs and use the arrow keys: 1% a press, 10% with Shift.
 */
function ColorPickerArea({ className, style, ...props }: ComponentProps<"div">) {
  const picker = useColorPicker();
  const { h, s, v } = picker.active;
  const dragging = useRef(false);

  const moveTo = (event: PointerEvent<HTMLDivElement>) => {
    const rect = event.currentTarget.getBoundingClientRect();
    const x = Math.min(1, Math.max(0, (event.clientX - rect.left) / rect.width));
    const y = Math.min(1, Math.max(0, (event.clientY - rect.top) / rect.height));
    picker.setActive({ ...picker.active, s: x, v: 1 - y });
  };
  // Every browser steps the same way: 1% a press, 10% with Shift, Home and End to the ends.
  const onKeyDown = (axis: "s" | "v") => (event: KeyboardEvent<HTMLInputElement>) => {
    const step = event.shiftKey ? 0.1 : 0.01;
    const current = picker.active[axis];
    const target = { ArrowRight: current + step, ArrowUp: current + step, ArrowLeft: current - step, ArrowDown: current - step, Home: 0, End: 1 }[
      event.key
    ];
    if (target === undefined) return;
    event.preventDefault();
    picker.setActive({ ...picker.active, [axis]: Math.min(1, Math.max(0, Math.round(target * 100) / 100)) }, { commit: true });
  };
  const onChange = (axis: "s" | "v") => (event: ChangeEvent<HTMLInputElement>) =>
    picker.setActive({ ...picker.active, [axis]: Number(event.target.value) / 100 }, { commit: true });

  return (
    <div
      data-slot="color-picker-area"
      data-disabled={picker.disabled || undefined}
      className={cn(
        "group/area relative h-44 w-full shrink-0 cursor-crosshair touch-none rounded-lg select-none data-disabled:cursor-not-allowed data-disabled:opacity-50",
        className,
      )}
      style={{
        background: `linear-gradient(to top, #000, transparent), linear-gradient(to right, #fff, transparent), hsl(${h} 100% 50%)`,
        ...style,
      }}
      onPointerDown={(event) => {
        if (picker.disabled || event.button !== 0) return;
        dragging.current = true;
        event.currentTarget.setPointerCapture?.(event.pointerId);
        moveTo(event);
      }}
      onPointerMove={(event) => {
        if (dragging.current) moveTo(event);
      }}
      onPointerUp={() => {
        if (!dragging.current) return;
        dragging.current = false;
        picker.commit();
      }}
      onPointerCancel={() => {
        dragging.current = false;
      }}
      {...props}
    >
      <span aria-hidden className={cn("pointer-events-none absolute inset-0 rounded-[inherit]", hairline)} />
      <span
        data-slot="color-picker-area-thumb"
        aria-hidden
        className={cn(
          "pointer-events-none absolute -translate-1/2",
          thumbLook,
          "outline-1 -outline-offset-1 outline-transparent transition-[outline-color,box-shadow] duration-150 ease-out group-has-[:focus-visible]/area:outline-ring group-has-[:focus-visible]/area:ring-2 group-has-[:focus-visible]/area:ring-ring/40",
        )}
        style={{ left: `${s * 100}%`, top: `${(1 - v) * 100}%`, background: opaqueHex(picker.active) }}
      />
      <input
        type="range"
        aria-label="Saturation"
        aria-valuetext={`${pct(s)}%`}
        min={0}
        max={100}
        step={1}
        value={pct(s)}
        disabled={picker.disabled}
        onChange={onChange("s")}
        onKeyDown={onKeyDown("s")}
        className="sr-only"
      />
      <input
        type="range"
        aria-label="Brightness"
        aria-orientation="vertical"
        aria-valuetext={`${pct(v)}%`}
        min={0}
        max={100}
        step={1}
        value={pct(v)}
        disabled={picker.disabled}
        onChange={onChange("v")}
        onKeyDown={onKeyDown("v")}
        className="sr-only"
      />
    </div>
  );
}

export interface ColorPickerSliderOwnProps {
  /**
   * Across, or upright beside the area.
   * @remarks `"horizontal" | "vertical"`
   * @defaultValue "horizontal"
   */
  orientation?: "horizontal" | "vertical";
}

function ColorSlider({
  part,
  label,
  value,
  max,
  step,
  onValueChange,
  track,
  thumb,
  checkered,
  orientation = "horizontal",
  className,
}: {
  part: "hue" | "alpha";
  label: string;
  value: number;
  max: number;
  step: number;
  onValueChange: (value: number) => void;
  track: string;
  thumb: string;
  checkered?: boolean;
  orientation?: "horizontal" | "vertical";
  className?: string;
}) {
  const picker = useColorPicker();
  const vertical = orientation === "vertical";
  return (
    // Base UI Sliders take the label of the Field around them. This inner Field keeps an outer Field's label
    // on the Color Picker's text input, where the whole value lives.
    <BaseField.Root className="contents">
      <BaseSlider.Root
        data-slot={`color-picker-${part}`}
        value={value}
        min={0}
        max={max}
        step={step}
        largeStep={step * 10}
        orientation={orientation}
        disabled={picker.disabled}
        thumbAlignment="edge"
        onValueChange={(next) => onValueChange(next as number)}
        onValueCommitted={() => picker.commit()}
        className={cn(vertical ? "h-full" : "w-full", "data-disabled:opacity-50", className)}
      >
        <BaseSlider.Control
          data-slot={`color-picker-${part}-control`}
          className={cn(
            "relative flex touch-none items-center select-none data-disabled:cursor-not-allowed",
            vertical ? "h-full w-3 flex-col pointer-coarse:w-11" : "h-3 w-full pointer-coarse:h-11",
          )}
        >
          <BaseSlider.Track
            data-slot={`color-picker-${part}-track`}
            className={cn("relative rounded-full", vertical ? "h-full w-3" : "h-3 w-full", checkered && checker)}
          >
            <span aria-hidden className={cn("absolute inset-0 rounded-full", hairline)} style={{ background: track }} />
            <BaseSlider.Thumb
              data-slot={`color-picker-${part}-thumb`}
              aria-label={label}
              className={cn(
                "block",
                thumbLook,
                "outline-1 -outline-offset-1 outline-transparent transition-[outline-color,box-shadow] duration-150 ease-out has-[:focus-visible]:outline-ring has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-ring/40",
                "pointer-coarse:before:absolute pointer-coarse:before:top-1/2 pointer-coarse:before:left-1/2 pointer-coarse:before:size-11 pointer-coarse:before:-translate-1/2 pointer-coarse:before:rounded-full",
                "data-disabled:cursor-not-allowed",
              )}
              style={{ background: thumb }}
            />
          </BaseSlider.Track>
        </BaseSlider.Control>
      </BaseSlider.Root>
    </BaseField.Root>
  );
}

const hues = [0, 60, 120, 180, 240, 300, 360].map((h) => `hsl(${h} 100% 50%)`).join(", ");

/** The hue, as a rainbow slider. */
function ColorPickerHue({ orientation = "horizontal", className }: ColorPickerSliderOwnProps & { className?: string }) {
  const picker = useColorPicker();
  const { h } = picker.active;
  return (
    <ColorSlider
      part="hue"
      label="Hue"
      value={Math.round(h)}
      max={360}
      step={1}
      onValueChange={(next) => picker.setActive({ ...picker.active, h: next })}
      track={`linear-gradient(${orientation === "vertical" ? "to top" : "to right"}, ${hues})`}
      thumb={`hsl(${h} 100% 50%)`}
      orientation={orientation}
      className={className}
    />
  );
}

/** Opacity, as a slider from clear to the color over a checkerboard. Renders nothing when `alpha` is false. */
function ColorPickerAlpha({ orientation = "horizontal", className }: ColorPickerSliderOwnProps & { className?: string }) {
  const picker = useColorPicker();
  if (!picker.alpha) return null;
  const opaque = opaqueHex(picker.active);
  return (
    <ColorSlider
      part="alpha"
      label="Opacity"
      value={picker.active.alpha}
      max={1}
      step={0.01}
      onValueChange={(next) => picker.setActive({ ...picker.active, alpha: next })}
      track={`linear-gradient(${orientation === "vertical" ? "to top" : "to right"}, transparent, ${opaque})`}
      thumb={formatColor(picker.active, "hex")}
      checkered
      orientation={orientation}
      className={className}
    />
  );
}

/** A swatch of the color being edited, over a checkerboard. */
function ColorPickerPreview({ className, ...props }: ComponentProps<"span">) {
  const picker = useColorPicker();
  return (
    <span
      data-slot="color-picker-preview"
      aria-hidden
      className={cn("relative size-9 shrink-0 overflow-hidden rounded-md", checker, className)}
      {...props}
    >
      <span className={cn("absolute inset-0 rounded-[inherit]", hairline)} style={{ background: formatColor(picker.active, "hex") }} />
    </span>
  );
}

export { ColorPicker, ColorPickerAlpha, ColorPickerArea, ColorPickerHue, ColorPickerPreview, useColorPicker };
