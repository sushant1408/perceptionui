"use client";

import { Field as BaseField } from "@base-ui/react/field";
import { Slider as BaseSlider } from "@base-ui/react/slider";
import { Pipette, Plus, RotateCw } from "lucide-react";
import {
  type ChangeEvent,
  type ComponentProps,
  createContext,
  type KeyboardEvent,
  type PointerEvent,
  type RefObject,
  useContext,
  useLayoutEffect,
  useRef,
  useState,
  useSyncExternalStore,
} from "react";
import {
  channelsOf,
  colorAt,
  FORMATS,
  type Format,
  formatColor,
  fromChannels,
  formatGradient,
  type Gradient,
  type GradientType,
  type Hsva,
  isGradient,
  MAX_STOPS,
  MIN_STOPS,
  type Oklch,
  parseColor,
  parseGradient,
  sameColor,
  seedGradient,
  stopInWidestGap,
  toOklch,
  withoutStop,
  withStop,
} from "@/registry/perception/lib/color";
import { cn } from "@/registry/perception/lib/utils";
import { Button, type ButtonProps } from "@/registry/perception/ui/button";
import { InputGroup, InputGroupAddon, InputGroupButton, InputGroupInput } from "@/registry/perception/ui/input-group";
import { NumberField, NumberFieldGroup, NumberFieldInput } from "@/registry/perception/ui/number-field";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/registry/perception/ui/select";
import { Tabs, TabsList, TabsTrigger } from "@/registry/perception/ui/tabs";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/registry/perception/ui/tooltip";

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
  /** Called when another format is picked. */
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
  /** Sets the gradient, or updates the latest one: two changes in one click both land. */
  setGradient: (gradient: Gradient | ((current: Gradient) => Gradient), options?: { commit?: boolean; selected?: number }) => void;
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

const opaque = (color: Hsva): Hsva => ({ ...color, alpha: 1 });

/**
 * The state a value describes, or undefined when the picker can't show it. Grays keep `previous`'s hue. With
 * `alpha` off, every color is made opaque, so nothing is drawn see-through that isn't reported that way.
 */
function stateFrom(value: string, modes: ColorPickerMode[], alpha: boolean, previous?: State): State | undefined {
  if (isGradient(value)) {
    const parsed = modes.includes("gradient") ? parseGradient(value) : undefined;
    if (!parsed) return undefined;
    const gradient = alpha ? parsed : { ...parsed, stops: parsed.stops.map((stop) => ({ ...stop, color: opaque(stop.color) })) };
    return { mode: "gradient", solid: previous?.solid ?? gradient.stops[0].color, gradient, selected: gradient.stops[0].id };
  }
  const parsed = parseColor(value, previous?.solid);
  if (!parsed) return undefined;
  const color = alpha ? parsed : opaque(parsed);
  if (!modes.includes("solid")) {
    const gradient = seedGradient(color);
    return { mode: "gradient", solid: color, gradient, selected: gradient.stops[0].id };
  }
  return { mode: "solid", solid: color, gradient: previous?.gradient ?? null, selected: previous?.selected ?? 0 };
}

function initialState(value: string, modes: ColorPickerMode[], alpha: boolean): State {
  const state = stateFrom(value, modes, alpha);
  if (state) return state;
  warn(value);
  return stateFrom("#000000", modes, alpha)!;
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

/**
 * True when the Field around the picker is disabled. Base UI has no public way to read a Field's state, and
 * the picker's parts sit in their own inner Fields (see `Isolated`), so it reads the Field's attribute.
 */
function useFieldDisabled(ref: RefObject<HTMLElement | null>) {
  return useSyncExternalStore(
    (notify) => {
      const field = ref.current?.closest('[data-slot="field"]');
      if (!field) return () => {};
      const observer = new MutationObserver(notify);
      observer.observe(field, { attributes: true, attributeFilter: ["data-disabled"] });
      return () => observer.disconnect();
    },
    () => ref.current?.closest('[data-slot="field"]')?.hasAttribute("data-disabled") ?? false,
    () => false,
  );
}

/**
 * Base UI controls take the label, id and disabled state of the Field around them, so in a Field the sliders,
 * channels and format select would share the text input's id and steal its label. Each sits in its own inner
 * Field; the outer Field's label stays on `ColorPickerInput`, where the whole value lives.
 */
function Isolated({ disabled, children }: { disabled: boolean; children: React.ReactNode }) {
  return (
    <BaseField.Root disabled={disabled} className="contents">
      {children}
    </BaseField.Root>
  );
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
  const [state, setState] = useState<State>(() => initialState(value ?? defaultValue, modes, alpha));
  const [ownFormat, setOwnFormat] = useState<Format>(defaultFormat);
  const format = formatProp ?? ownFormat;
  // The last value this picker reported. A controlled parent passing it back is an echo, not a change, so a
  // drag never re-reads a rounded string and the thumbs never drift.
  const [reported, setReported] = useState(value);
  const [seenValue, setSeenValue] = useState(value);

  if (value !== undefined && value !== seenValue) {
    setSeenValue(value);
    if (value !== reported) {
      const next = stateFrom(value, modes, alpha, state);
      if (next) setState(next);
      else warn(value);
      setReported(value);
    }
  }

  const current = valueOf(state, format, alpha);
  const root = useRef<HTMLDivElement>(null);
  const fieldDisabled = useFieldDisabled(root);

  // The latest state, for changes made after this render: a click can apply a typed color and then pick a
  // stop, and the second change has to build on the first, not on the state this render saw.
  const live = useRef(state);
  useLayoutEffect(() => {
    live.current = state;
  });

  const update = (next: State, options?: { commit?: boolean; format?: Format }) => {
    live.current = next;
    setState(next);
    const written = valueOf(next, options?.format ?? format, alpha);
    setReported(written);
    onValueChange?.(written, detailsOf(next, alpha));
    if (options?.commit) onValueCommit?.(written);
  };

  const activeOf = (s: State) =>
    s.mode === "gradient" && s.gradient ? (s.gradient.stops.find((stop) => stop.id === s.selected) ?? s.gradient.stops[0]).color : s.solid;

  const context: ColorPickerContextValue = {
    mode: state.mode,
    modes,
    format,
    alpha,
    disabled: disabled || fieldDisabled,
    value: current,
    active: activeOf(state),
    setActive: (color, options) => {
      const s = live.current;
      if (s.mode === "gradient" && s.gradient) {
        const id = s.gradient.stops.some((stop) => stop.id === s.selected) ? s.selected : s.gradient.stops[0].id;
        const stops = s.gradient.stops.map((stop) => (stop.id === id ? { ...stop, color } : stop));
        update({ ...s, gradient: { ...s.gradient, stops } }, options);
      } else update({ ...s, solid: color }, options);
    },
    setFormat: (next) => {
      if (formatProp === undefined) setOwnFormat(next);
      onFormatChange?.(next);
      update(live.current, { commit: true, format: next });
    },
    setMode: (mode) => {
      const s = live.current;
      if (mode === s.mode) return;
      if (mode === "gradient" && !s.gradient) {
        const gradient = seedGradient(s.solid);
        update({ ...s, mode, gradient, selected: gradient.stops[0].id }, { commit: true });
      } else update({ ...s, mode }, { commit: true });
    },
    gradient: state.gradient,
    selected: state.selected,
    setGradient: (gradient, options) => {
      const s = live.current;
      const next = typeof gradient === "function" ? (s.gradient ? gradient(s.gradient) : null) : gradient;
      if (next) update({ ...s, gradient: next, selected: options?.selected ?? s.selected }, options);
    },
    setSelected: (selected) => {
      live.current = { ...live.current, selected };
      setState(live.current);
    },
    commit: () => onValueCommit?.(valueOf(live.current, format, alpha)),
  };

  // A press anywhere else in the picker first applies a color typed into the text field: otherwise picking
  // another stop would redraw the field with that stop's color, and the typed text would be lost.
  const applyTypedColor = (event: PointerEvent<HTMLDivElement>) => {
    const field = root.current?.querySelector<HTMLElement>('[data-slot="color-picker-input"]');
    const input = field?.querySelector("input");
    if (input && document.activeElement === input && !field!.contains(event.target as Node)) input.blur();
  };

  return (
    <ColorPickerContext.Provider value={context}>
      <div
        ref={root}
        data-slot="color-picker"
        data-disabled={disabled || fieldDisabled || undefined}
        className={cn("flex w-66 flex-col gap-3", className)}
        {...props}
        onPointerDownCapture={(event) => {
          applyTypedColor(event);
          props.onPointerDownCapture?.(event);
        }}
      >
        {children}
        {name ? <input type="hidden" name={name} value={current} disabled={disabled || fieldDisabled} /> : null}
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
  onValueCommit,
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
  onValueCommit: (value: number) => void;
  track: string;
  thumb: string;
  checkered?: boolean;
  orientation?: "horizontal" | "vertical";
  className?: string;
}) {
  const picker = useColorPicker();
  const vertical = orientation === "vertical";
  return (
    <Isolated disabled={picker.disabled}>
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
        // Base UI commits in the same key press as the change, before the picker re-renders, so the commit
        // carries its own value instead of reading the picker's.
        onValueCommitted={(next) => onValueCommit(next as number)}
        className={cn(vertical ? "flex self-stretch" : "w-full", "data-disabled:opacity-50", className)}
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
    </Isolated>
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
      onValueCommit={(next) => picker.setActive({ ...picker.active, h: next }, { commit: true })}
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
      onValueCommit={(next) => picker.setActive({ ...picker.active, alpha: next }, { commit: true })}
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

const InInput = createContext(false);

/**
 * The color as text in the current format. Takes any CSS color; Enter or leaving applies it, a color it can't
 * read is marked invalid, and Escape puts back the last good one. Children sit at its end, like the
 * eyedropper. In a Field, the Field's label and description name this input.
 */
function ColorPickerInput({
  className,
  children,
  ...props
}: Omit<ComponentProps<typeof InputGroupInput>, "value" | "defaultValue" | "onChange" | "className"> & { className?: string }) {
  const picker = useColorPicker();
  const written = formatColor(picker.active, picker.format, { alpha: picker.alpha });
  const [draft, setDraft] = useState(written);
  const [shown, setShown] = useState(written);
  const [invalid, setInvalid] = useState(false);
  if (written !== shown) {
    setShown(written);
    setDraft(written);
    setInvalid(false);
  }

  const apply = () => {
    if (draft === written) return;
    const next = parseColor(draft, picker.active);
    if (!next) {
      setInvalid(true);
      return;
    }
    const color = picker.alpha ? next : { ...next, alpha: 1 };
    picker.setActive(color, { commit: true });
    // A typed color in another syntax is shown back in the current format.
    setDraft(formatColor(color, picker.format, { alpha: picker.alpha }));
  };

  return (
    <div data-slot="color-picker-input" className={cn("flex min-w-0 flex-1", className)}>
      <InInput.Provider value>
        <InputGroup className="w-full">
          <InputGroupInput
            aria-label="Color"
            aria-invalid={invalid || undefined}
            spellCheck={false}
            autoComplete="off"
            value={draft}
            disabled={picker.disabled}
            onChange={(event) => {
              setDraft(event.target.value);
              setInvalid(false);
            }}
            onBlur={apply}
            onKeyDown={(event) => {
              if (event.key === "Enter") apply();
              if (event.key === "Escape") {
                setDraft(written);
                setInvalid(false);
              }
            }}
            // 12px for a mouse; touch keeps 16px so iOS doesn't zoom.
            className="font-mono pointer-fine:[--field-text:0.75rem]"
            {...props}
          />
          {children ? (
            <InputGroupAddon align="inline-end" className="empty:hidden">
              {children}
            </InputGroupAddon>
          ) : null}
        </InputGroup>
      </InInput.Provider>
    </div>
  );
}

/** Picks the format the value is written in. */
function ColorPickerFormat({ className }: { className?: string }) {
  const picker = useColorPicker();
  return (
    <div data-slot="color-picker-format" className="contents">
      <Isolated disabled={picker.disabled}>
        <Select value={picker.format} onValueChange={(next) => picker.setFormat(next as Format)} disabled={picker.disabled}>
          <SelectTrigger aria-label="Color format" className={cn("w-[5.75rem] shrink-0 font-mono uppercase pointer-fine:text-xs", className)}>
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {FORMATS.map((format) => (
              <SelectItem key={format} value={format} className="font-mono uppercase pointer-fine:text-xs">
                {format}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </Isolated>
    </div>
  );
}

type Channel = { key: string; label: string; min?: number; max?: number; step: number; digits: number; wraps?: boolean };

const CHANNELS: Record<Format, Channel[]> = {
  hex: [
    { key: "R", label: "Red", min: 0, max: 255, step: 1, digits: 0 },
    { key: "G", label: "Green", min: 0, max: 255, step: 1, digits: 0 },
    { key: "B", label: "Blue", min: 0, max: 255, step: 1, digits: 0 },
  ],
  rgb: [],
  hsl: [
    { key: "H", label: "Hue", step: 1, digits: 1, wraps: true },
    { key: "S", label: "Saturation", min: 0, max: 100, step: 1, digits: 1 },
    { key: "L", label: "Lightness", min: 0, max: 100, step: 1, digits: 1 },
  ],
  oklch: [
    { key: "L", label: "Lightness", min: 0, max: 1, step: 0.01, digits: 3 },
    { key: "C", label: "Chroma", min: 0, max: 0.4, step: 0.001, digits: 3 },
    { key: "H", label: "Hue", step: 1, digits: 1, wraps: true },
  ],
};
CHANNELS.rgb = CHANNELS.hex;
const OPACITY: Channel = { key: "A", label: "Opacity", min: 0, max: 100, step: 1, digits: 0 };

/** One number field per channel of the current format, plus opacity: R G B, H S L, or L C H. */
function ColorPickerChannels({ className, ...props }: ComponentProps<"div">) {
  const picker = useColorPicker();
  const channels = picker.alpha ? [...CHANNELS[picker.format], OPACITY] : CHANNELS[picker.format];
  const values = [...channelsOf(picker.active, picker.format), Math.round(picker.active.alpha * 100)];

  const change = (index: number, next: number | null, commit = false) => {
    if (next === null || !Number.isFinite(next)) return;
    const channel = channels[index];
    const value = channel.wraps ? ((next % 360) + 360) % 360 : next;
    const updated = values.map((n, i) => (i === index ? value : n));
    const color = fromChannels(updated.slice(0, 3), picker.alpha ? updated[3] / 100 : 1, picker.format, picker.active);
    if (color) picker.setActive(color, { commit });
  };

  return (
    <div
      data-slot="color-picker-channels"
      className={cn("grid gap-1.5", channels.length === 4 ? "grid-cols-4" : "grid-cols-3", className)}
      {...props}
    >
      {channels.map((channel, index) => (
        <Isolated key={`${picker.format}-${channel.label}`} disabled={picker.disabled}>
          <NumberField
            value={values[index]}
            min={channel.min}
            max={channel.max}
            step={channel.step}
            largeStep={channel.step * 10}
            locale="en-US"
            format={{ maximumFractionDigits: channel.digits }}
            disabled={picker.disabled}
            // Typed text applies when it's done: half-typed, "0" on the way to "0.6" is black and would wipe the
            // chroma. Arrows, wheel and scrubbing apply as they go.
            onValueChange={(next, details) => {
              if (details.reason !== "input-change") change(index, next);
            }}
            onValueCommitted={(next) => change(index, next, true)}
          >
            <NumberFieldGroup>
              <span aria-hidden className="ps-2 font-mono text-[11px] text-muted-foreground">
                {channel.key}
              </span>
              <NumberFieldInput aria-label={`${channel.label} channel`} className="min-w-0 px-1.5 font-mono tabular-nums pointer-fine:[--field-text:0.75rem]" />
            </NumberFieldGroup>
          </NumberField>
        </Isolated>
      ))}
    </div>
  );
}

const subscribeToNothing = () => () => {};
const browserHasEyeDropper = () => "EyeDropper" in window;
// TypeScript's DOM types don't include the EyeDropper API yet.
type EyeDropperApi = new () => { open: () => Promise<{ sRGBHex: string }> };

/**
 * Picks a color from anywhere on the screen. Renders nothing in browsers without an eyedropper (Safari and
 * Firefox today), and only after the page loads, so server and browser render the same HTML.
 */
function ColorPickerEyeDropper({ className, ...props }: Omit<ButtonProps, "onClick" | "children">) {
  const picker = useColorPicker();
  const inInput = useContext(InInput);
  const supported = useSyncExternalStore(subscribeToNothing, browserHasEyeDropper, () => false);
  if (!supported) return null;

  const pick = async () => {
    try {
      const { sRGBHex } = await new (window as unknown as { EyeDropper: EyeDropperApi }).EyeDropper().open();
      const next = parseColor(sRGBHex, picker.active);
      if (next) picker.setActive({ ...next, alpha: picker.active.alpha }, { commit: true });
    } catch {
      // Escape cancels the eyedropper by rejecting; nothing changes.
    }
  };
  const label = "Pick a color from the screen";
  return inInput ? (
    <InputGroupButton data-slot="color-picker-eyedropper" size="icon-xs" aria-label={label} disabled={picker.disabled} onClick={pick} className={className}>
      <Pipette />
    </InputGroupButton>
  ) : (
    <Button
      data-slot="color-picker-eyedropper"
      variant="outline"
      size="icon"
      aria-label={label}
      disabled={picker.disabled}
      onClick={pick}
      className={className}
      {...props}
    >
      <Pipette />
    </Button>
  );
}

export interface ColorPickerSwatchesOwnProps {
  /** The preset colors, as CSS strings. Each button is named by its string. */
  colors: readonly string[];
}

/** Preset colors to click. The one matching the current color is marked pressed. */
function ColorPickerSwatches({ colors, className, ...props }: ColorPickerSwatchesOwnProps & ComponentProps<"div">) {
  const picker = useColorPicker();
  const current = picker.alpha ? picker.active : { ...picker.active, alpha: 1 };
  return (
    <div data-slot="color-picker-swatches" role="group" aria-label="Swatches" className={cn("grid grid-cols-6 gap-1.5", className)} {...props}>
      {colors.map((color) => {
        const parsed = parseColor(color);
        if (!parsed) return null;
        return (
          <button
            key={color}
            type="button"
            data-slot="color-picker-swatch"
            aria-label={color}
            aria-pressed={sameColor(parsed, current)}
            disabled={picker.disabled}
            onClick={() => {
              const next = parseColor(color, picker.active)!;
              picker.setActive(picker.alpha ? next : { ...next, alpha: 1 }, { commit: true });
            }}
            className={cn(
              "relative aspect-square cursor-pointer rounded-md disabled:cursor-not-allowed disabled:opacity-50",
              checker,
              // Pressed: a 2px gap in the page color, then a 2px ring in the text color, outside the swatch.
              "aria-pressed:shadow-[0_0_0_2px_var(--color-background),0_0_0_4px_var(--color-foreground)]",
              "outline-1 -outline-offset-1 outline-transparent transition-[outline-color,box-shadow] duration-150 ease-out focus-visible:outline-ring focus-visible:ring-2 focus-visible:ring-ring/20",
              // 6px gaps: each swatch reaches 3px into them, 44px on touch without overlapping its neighbors.
              "pointer-coarse:before:absolute pointer-coarse:before:-inset-[3px]",
            )}
          >
            <span aria-hidden className={cn("absolute inset-0 rounded-[inherit]", hairline)} style={{ background: color }} />
          </button>
        );
      })}
    </div>
  );
}

const MODE_LABELS: Record<ColorPickerMode, string> = { solid: "Color", gradient: "Gradient" };

/** The Color and Gradient tabs, in the order `modes` gives. Renders nothing when there's one mode. */
function ColorPickerModes({ className }: { className?: string }) {
  const picker = useColorPicker();
  if (picker.modes.length < 2) return null;
  return (
    <Tabs value={picker.mode} onValueChange={(mode) => picker.setMode(mode as ColorPickerMode)} data-slot="color-picker-modes">
      <TabsList aria-label="Fill" className={cn("w-full", className)}>
        {picker.modes.map((mode) => (
          <TabsTrigger key={mode} value={mode} disabled={picker.disabled} className="flex-1">
            {MODE_LABELS[mode]}
          </TabsTrigger>
        ))}
      </TabsList>
    </Tabs>
  );
}

/** Pixels a stop can be dragged above or below the bar before release removes it. */
const REMOVE_DISTANCE = 32;
const sortedStops = (g: Gradient) => [...g.stops].sort((a, b) => a.position - b.position);

/**
 * The gradient laid flat with a ring for each stop, and a button to add one. Click the bar to add a stop,
 * drag a ring to move it, and drag it off or press Delete to remove it. Renders only on the Gradient tab.
 */
function ColorPickerGradientStops({ className, ...props }: ComponentProps<"div">) {
  const picker = useColorPicker();
  const bar = useRef<HTMLDivElement>(null);
  const drag = useRef<{ id: number; leaving: boolean } | null>(null);
  const [leaving, setLeaving] = useState<number | null>(null);
  const g = picker.gradient;
  if (picker.mode !== "gradient" || !g) return null;

  const full = g.stops.length >= MAX_STOPS;
  const sorted = sortedStops(g);
  const positionAt = (clientX: number) => {
    const rect = bar.current!.getBoundingClientRect();
    return Math.min(100, Math.max(0, ((clientX - rect.left) / rect.width) * 100));
  };
  const move = (id: number, position: number, commit = false) =>
    picker.setGradient((current) => ({ ...current, stops: current.stops.map((stop) => (stop.id === id ? { ...stop, position } : stop)) }), { commit });
  const remove = (id: number) => {
    if (g.stops.length <= MIN_STOPS) return;
    const index = sorted.findIndex((stop) => stop.id === id);
    const neighbor = (sorted[index + 1] ?? sorted[index - 1]).id;
    picker.setGradient((current) => withoutStop(current, id), { commit: true, selected: neighbor });
    requestAnimationFrame(() =>
      [...(bar.current?.querySelectorAll<HTMLElement>("[data-stop-id]") ?? [])].find((el) => el.dataset.stopId === String(neighbor))?.focus(),
    );
  };
  const add = () => {
    if (full || picker.disabled) return;
    const stop = stopInWidestGap(g);
    picker.setGradient((current) => withStop(current, stop), { commit: true, selected: stop.id });
  };

  return (
    <div data-slot="color-picker-gradient-stops" className={cn("flex items-center gap-1", className)} {...props}>
      {/* Inset 8px, so a stop at either end doesn't hang past the picker's edge. */}
      <div className="min-w-0 flex-1 px-2">
        <div
          ref={bar}
          data-slot="color-picker-stops"
          data-disabled={picker.disabled || undefined}
          className={cn(
            "relative h-3 touch-none rounded-full select-none",
            checker,
            full || picker.disabled ? "cursor-default" : "cursor-copy",
            "data-disabled:opacity-50",
          )}
          onPointerDown={(event) => {
            if (picker.disabled || full || event.button !== 0 || (event.target as HTMLElement).closest("[data-stop-id]")) return;
            const position = positionAt(event.clientX);
            const id = Math.max(...g.stops.map((s) => s.id)) + 1;
            // The color comes from the latest gradient, which may have just taken a typed color.
            picker.setGradient((current) => withStop(current, { id, color: colorAt(current, position), position }), { selected: id });
            drag.current = { id, leaving: false };
            event.currentTarget.setPointerCapture?.(event.pointerId);
          }}
          onPointerMove={(event) => {
            const d = drag.current;
            if (!d) return;
            const rect = bar.current!.getBoundingClientRect();
            d.leaving = g.stops.length > MIN_STOPS && (event.clientY < rect.top - REMOVE_DISTANCE || event.clientY > rect.bottom + REMOVE_DISTANCE);
            setLeaving(d.leaving ? d.id : null);
            move(d.id, positionAt(event.clientX));
          }}
          onPointerUp={() => {
            const d = drag.current;
            drag.current = null;
            setLeaving(null);
            if (!d) return;
            if (d.leaving) remove(d.id);
            else picker.commit();
          }}
          onPointerCancel={() => {
            drag.current = null;
            setLeaving(null);
          }}
        >
          <span
            aria-hidden
            className={cn("absolute inset-0 rounded-[inherit]", hairline)}
            style={{ background: formatGradient({ ...g, type: "linear", angle: 90 }, "hex") }}
          />
          {/* In position order, so Tab follows the bar. Keys are ids, so a moving stop keeps its node and focus. */}
          {sorted.map((stop, index) => {
            const rank = index + 1;
            const at = Math.round(stop.position);
            const selected = stop.id === picker.selected;
            return (
              <span
                key={stop.id}
                data-slot="color-picker-stop"
                data-stop-id={stop.id}
                data-selected={selected || undefined}
                data-leaving={leaving === stop.id || undefined}
                role="slider"
                tabIndex={picker.disabled ? -1 : 0}
                aria-label={`Stop ${rank} of ${g.stops.length}`}
                aria-valuemin={0}
                aria-valuemax={100}
                aria-valuenow={at}
                aria-valuetext={`${formatColor(stop.color, picker.format, { alpha: picker.alpha })} at ${at}%`}
                aria-disabled={picker.disabled || undefined}
                onFocus={() => {
                  if (!picker.disabled) picker.setSelected(stop.id);
                }}
                onPointerDown={(event) => {
                  if (picker.disabled || event.button !== 0) return;
                  event.stopPropagation();
                  picker.setSelected(stop.id);
                  drag.current = { id: stop.id, leaving: false };
                  bar.current?.setPointerCapture?.(event.pointerId);
                }}
                onKeyDown={(event) => {
                  if (picker.disabled) return;
                  const step = event.shiftKey ? 10 : 1;
                  const target = {
                    ArrowLeft: stop.position - step,
                    ArrowDown: stop.position - step,
                    ArrowRight: stop.position + step,
                    ArrowUp: stop.position + step,
                    Home: 0,
                    End: 100,
                  }[event.key];
                  if (target !== undefined) {
                    event.preventDefault();
                    move(stop.id, Math.min(100, Math.max(0, Math.round(target))), true);
                  } else if (event.key === "Delete" || event.key === "Backspace") {
                    event.preventDefault();
                    remove(stop.id);
                  }
                }}
                className={cn(
                  "absolute top-1/2 -translate-x-1/2 -translate-y-1/2 cursor-grab active:cursor-grabbing",
                  thumbLook,
                  // Selected: a 1px gap in the page color, then a 2px ring in the text color.
                  "data-selected:z-10 data-selected:shadow-[0_0_0_1px_var(--color-background),0_0_0_3px_var(--color-foreground),0_1px_3px_oklch(0_0_0/0.3)]",
                  "outline-1 -outline-offset-1 outline-transparent transition-[opacity,scale,outline-color,box-shadow] duration-150 ease-out motion-reduce:transition-none focus-visible:outline-ring focus-visible:ring-2 focus-visible:ring-ring/20",
                  "data-leaving:scale-90 data-leaving:opacity-40",
                  "aria-disabled:cursor-not-allowed",
                  "pointer-coarse:before:absolute pointer-coarse:before:top-1/2 pointer-coarse:before:left-1/2 pointer-coarse:before:size-11 pointer-coarse:before:-translate-1/2",
                )}
                style={{ left: `${stop.position}%`, background: opaqueHex(stop.color) }}
              />
            );
          })}
        </div>
      </div>
      <Tooltip>
        <TooltipTrigger
          render={
            <Button
              variant="ghost"
              size="icon-sm"
              aria-label="Add stop"
              disabled={full || picker.disabled}
              // At the stop limit the button stays focusable, so its tooltip can say why.
              focusableWhenDisabled={full && !picker.disabled}
              onClick={add}
              className="shrink-0"
            />
          }
        >
          <Plus aria-hidden />
        </TooltipTrigger>
        <TooltipContent>{full ? `Up to ${MAX_STOPS} stops` : "Add stop"}</TooltipContent>
      </Tooltip>
    </div>
  );
}

const GRADIENT_TYPES: { value: GradientType; label: string }[] = [
  { value: "linear", label: "Linear" },
  { value: "radial", label: "Radial" },
  { value: "conic", label: "Conic" },
];

/** A number field typed as text: Enter, blur and the arrow keys apply it; Shift steps by `largeStep`. */
function NumberText({
  label,
  value,
  onValue,
  largeStep,
  disabled,
  before,
  after,
  className,
}: {
  label: string;
  value: number;
  onValue: (n: number, commit: boolean) => void;
  largeStep: number;
  disabled: boolean;
  before?: React.ReactNode;
  after?: string;
  className?: string;
}) {
  const [draft, setDraft] = useState<string | null>(null);
  return (
    <Isolated disabled={disabled}>
      <InputGroup className={cn("shrink-0", className)}>
        {before ? <InputGroupAddon>{before}</InputGroupAddon> : null}
        <InputGroupInput
          aria-label={label}
          inputMode="numeric"
          disabled={disabled}
          value={draft ?? String(Math.round(value))}
          onChange={(event) => {
            setDraft(event.target.value);
            const n = Number(event.target.value);
            if (event.target.value.trim() !== "" && Number.isFinite(n)) onValue(n, false);
          }}
          onBlur={() => {
            if (draft !== null) onValue(value, true);
            setDraft(null);
          }}
          onKeyDown={(event) => {
            if (event.key === "Enter") {
              if (draft !== null) onValue(value, true);
              setDraft(null);
            }
            if (event.key !== "ArrowUp" && event.key !== "ArrowDown") return;
            event.preventDefault();
            setDraft(null);
            onValue(value + (event.shiftKey ? largeStep : 1) * (event.key === "ArrowUp" ? 1 : -1), true);
          }}
          className={cn("font-mono tabular-nums pointer-fine:[--field-text:0.75rem]", before ? "ps-0" : after ? "pe-0" : undefined)}
        />
        {after ? (
          <InputGroupAddon align="inline-end">
            <span className="text-xs text-muted-foreground">{after}</span>
          </InputGroupAddon>
        ) : null}
      </InputGroup>
    </Isolated>
  );
}

export interface ColorPickerGradientOptionsOwnProps {
  /** Narrower angle and position fields for tight layouts: `deg` after the angle instead of an icon. */
  dense?: boolean;
}

/** The gradient's type and angle, and the selected stop's position. Renders only on the Gradient tab. */
function ColorPickerGradientOptions({ dense, className, ...props }: ColorPickerGradientOptionsOwnProps & ComponentProps<"div">) {
  const picker = useColorPicker();
  const g = picker.gradient;
  if (picker.mode !== "gradient" || !g) return null;
  const stop = g.stops.find((s) => s.id === picker.selected) ?? g.stops[0];
  const wrap = (n: number) => ((n % 360) + 360) % 360;
  return (
    <div data-slot="color-picker-gradient-options" className={cn("flex gap-2", className)} {...props}>
      <Isolated disabled={picker.disabled}>
        <Select
          value={g.type}
          onValueChange={(type) => picker.setGradient({ ...g, type: type as GradientType }, { commit: true })}
          disabled={picker.disabled}
        >
          <SelectTrigger aria-label="Gradient type" className="min-w-0 flex-1 pointer-fine:text-xs">
            <SelectValue>{(type: GradientType) => GRADIENT_TYPES.find((t) => t.value === type)?.label}</SelectValue>
          </SelectTrigger>
          <SelectContent>
            {GRADIENT_TYPES.map((type) => (
              <SelectItem key={type.value} value={type.value} className="pointer-fine:text-xs">
                {type.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </Isolated>
      <NumberText
        label="Angle in degrees"
        value={g.angle}
        largeStep={15}
        onValue={(n, commit) => picker.setGradient({ ...g, angle: wrap(n) }, { commit })}
        disabled={picker.disabled || g.type === "radial"}
        before={dense ? undefined : <RotateCw aria-hidden className="size-3.5" />}
        after={dense ? "deg" : undefined}
        className={dense ? "w-14" : "w-[4.5rem]"}
      />
      <NumberText
        label="Stop position in percent"
        value={stop.position}
        largeStep={10}
        onValue={(n, commit) =>
          picker.setGradient({ ...g, stops: g.stops.map((s) => (s.id === stop.id ? { ...s, position: Math.min(100, Math.max(0, n)) } : s)) }, { commit })
        }
        disabled={picker.disabled}
        after="%"
        className={dense ? "w-14" : "w-[4.25rem]"}
      />
    </div>
  );
}

/** The whole gradient editor: stops, then type, angle and position, then a hairline. Gradient tab only. */
function ColorPickerGradient({ dense, className, ...props }: ColorPickerGradientOptionsOwnProps & ComponentProps<"div">) {
  const picker = useColorPicker();
  if (picker.mode !== "gradient" || !picker.gradient) return null;
  return (
    <div data-slot="color-picker-gradient" className={cn("flex flex-col gap-3 border-b border-border pb-3", className)} {...props}>
      <ColorPickerGradientStops />
      <ColorPickerGradientOptions dense={dense} />
    </div>
  );
}

export {
  ColorPicker,
  ColorPickerAlpha,
  ColorPickerArea,
  ColorPickerChannels,
  ColorPickerEyeDropper,
  ColorPickerFormat,
  ColorPickerGradient,
  ColorPickerGradientOptions,
  ColorPickerGradientStops,
  ColorPickerHue,
  ColorPickerInput,
  ColorPickerModes,
  ColorPickerPreview,
  ColorPickerSwatches,
  useColorPicker,
};
