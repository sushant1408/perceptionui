"use client";

import { LabelableProvider } from "@base-ui/react/internals/labelable-provider";
import { Radio } from "@base-ui/react/radio";
import { RadioGroup } from "@base-ui/react/radio-group";
import { Star, type LucideIcon } from "lucide-react";
import { useRef, useState, type ComponentProps, type PointerEvent } from "react";
import { cn } from "@/registry/perception/lib/utils";

export interface RatingOwnProps {
  /** The rating, controlled. `null` is no rating. */
  value?: number | null;
  /** The starting rating, uncontrolled. */
  defaultValue?: number | null;
  /** Called with the new rating, or `null` when it is cleared. */
  onValueChange?: (value: number | null) => void;
  /**
   * How many stars.
   * @defaultValue 5
   */
  max?: number;
  /**
   * The smallest step a person can pick: whole stars, or halves.
   * @defaultValue 1
   */
  precision?: 1 | 0.5;
  /** Show the value without letting anyone change it. Fills to the exact fraction. */
  readOnly?: boolean;
  disabled?: boolean;
  /** A rating must be picked before the form submits, and clicking it again doesn't clear it. */
  required?: boolean;
  /** The form field name. */
  name?: string;
  /**
   * The star size.
   * @defaultValue "default"
   */
  size?: "sm" | "default" | "lg";
  /**
   * The icon drawn for each step. To recolor the filled icons, set `--rating-color` in `className`.
   * @defaultValue Star
   */
  icon?: LucideIcon;
  /**
   * Names a value for screen readers: the read-only rating ("4.3 out of 5 stars" by default) and
   * each star of an input ("4 stars" by default). Use it for other icons or other languages.
   */
  getLabel?: (value: number, max: number) => string;
}

const sizes = { sm: "size-4", default: "size-5", lg: "size-6" };

const clamp = (value: number, min: number, max: number) => Math.min(max, Math.max(min, value));
const tidy = (value: number) => Number(value.toFixed(2));

/** One star: an empty outline with a filled copy over it, clipped to `fraction`. */
function RatingStar({
  index,
  fraction,
  size,
  icon: Icon,
  tappable,
}: {
  index: number;
  fraction: number;
  size: string;
  icon: LucideIcon;
  tappable?: boolean;
}) {
  return (
    <span
      data-slot="rating-star"
      data-index={index}
      // Stars someone taps get a 44px column on touch; read-only ones stay tight.
      className={cn("relative flex shrink-0 items-center justify-center", tappable && "pointer-coarse:h-11 pointer-coarse:w-11")}
    >
      <Icon aria-hidden className={cn(size, "text-muted-foreground/30")} />
      <Icon
        aria-hidden
        data-slot="rating-fill"
        style={{ clipPath: `inset(0 ${tidy(100 - fraction * 100)}% 0 0)` }}
        className={cn(
          size,
          // Light mode's primary is too pale to outline a star on its own, so the edge darkens there.
          "absolute fill-(--rating-color) text-(--rating-color) stroke-foreground/45 dark:stroke-(--rating-color)",
          "transition-[clip-path] duration-100 ease-out motion-reduce:transition-none",
        )}
      />
    </span>
  );
}

/**
 * Stars that show a rating, or let someone pick one. Read-only, it fills to the exact fraction
 * and reads as one image ("4.3 out of 5 stars"). As an input it is a radio group: arrow keys,
 * Field labels and form validation work as they do for any radio group, and a pointer picks by
 * where it lands on a star, half stars included.
 */
function Rating({
  value,
  defaultValue,
  onValueChange,
  max = 5,
  precision = 1,
  readOnly,
  disabled,
  required,
  name,
  size = "default",
  icon = Star,
  getLabel,
  className,
  ...props
}: RatingOwnProps & Omit<ComponentProps<"div">, "defaultValue" | "onChange">) {
  const [inner, setInner] = useState<number | null>(defaultValue ?? null);
  const [preview, setPreview] = useState<number | null>(null);
  const row = useRef<HTMLDivElement>(null);
  // The step the current press last acted on, or null when no press is under way. A drag changes
  // the value only on reaching a different step, so a finger wobbling after a clearing tap keeps it cleared.
  const pressed = useRef<number | null>(null);
  const current = value !== undefined ? value : inner;
  const stars = Array.from({ length: max }, (_, index) => index);

  if (readOnly) {
    const shown = clamp(current ?? 0, 0, max);
    return (
      <div
        {...props}
        data-slot="rating"
        data-size={size}
        role="img"
        // The name carries the value, so an input's aria-label passed along can't hide it. getLabel customizes it.
        aria-label={getLabel ? getLabel(shown, max) : `${tidy(shown)} out of ${max} stars`}
        aria-labelledby={undefined}
        className={cn("inline-flex w-fit items-center gap-0.5 [--rating-color:var(--color-primary)]", className)}
      >
        {stars.map((index) => (
          <RatingStar key={index} index={index} fraction={clamp(shown - index, 0, 1)} size={sizes[size]} icon={icon} />
        ))}
      </div>
    );
  }

  const steps = Array.from({ length: Math.round(max / precision) }, (_, index) => tidy((index + 1) * precision));
  // A value between steps checks the nearest one; nothing below the first step.
  const checked = current == null || current <= 0 ? null : clamp(Math.round(current / precision) * precision, precision, max);
  const shown = preview ?? checked ?? 0;

  const change = (next: number | null) => {
    if (value === undefined) setInner(next);
    onValueChange?.(next);
  };

  /** The step under a pointer: the star it is over, and with halves, which half. */
  const stepAt = (clientX: number) => {
    const elements = [...(row.current?.querySelectorAll<HTMLElement>("[data-slot=rating-star]") ?? [])];
    for (const [index, element] of elements.entries()) {
      const box = element.getBoundingClientRect();
      const last = index === elements.length - 1;
      if (clientX < box.right || last) {
        if (clientX < box.left && index === 0) return precision;
        const half = precision === 0.5 && clientX < box.left + box.width / 2;
        return half ? index + 0.5 : index + 1;
      }
    }
    return null;
  };

  const onPointerDown = (event: PointerEvent<HTMLDivElement>) => {
    if (disabled || event.button !== 0) return;
    const step = stepAt(event.clientX);
    if (step === null) return;
    pressed.current = step;
    event.currentTarget.setPointerCapture?.(event.pointerId);
    // Move focus to the radio picked, as clicking a native radio would, so arrow keys carry on
    // from there. The row's mousedown is cancelled below so the press can't pull focus away.
    const radios = event.currentTarget.parentElement?.querySelectorAll<HTMLElement>("[role=radio]");
    radios?.[steps.indexOf(step)]?.focus({ preventScroll: true });
    change(step === checked && !required ? null : step);
    setPreview(null);
  };
  const onPointerMove = (event: PointerEvent<HTMLDivElement>) => {
    if (disabled) return;
    const step = stepAt(event.clientX);
    if (pressed.current !== null) {
      if (step !== null && step !== pressed.current) {
        pressed.current = step;
        change(step);
      }
    } else if (event.pointerType === "mouse") {
      setPreview(step);
    }
  };
  const endDrag = () => {
    pressed.current = null;
  };

  return (
    <RadioGroup
      data-slot="rating"
      data-size={size}
      value={checked}
      onValueChange={(next) => change(next as number)}
      disabled={disabled}
      required={required}
      name={name}
      className={cn(
        "relative inline-flex w-fit items-center rounded-md data-disabled:opacity-50 [--rating-color:var(--color-primary)]",
        "outline-1 -outline-offset-1 outline-transparent has-focus-visible:outline-ring has-focus-visible:ring-2 has-focus-visible:ring-ring/20 transition-[outline-color,box-shadow] duration-150 ease-out",
        className,
      )}
      {...(props as Omit<ComponentProps<"div">, "onChange" | "defaultValue">)}
    >
      {/* One radio per step, for the keyboard and screen readers. The stars are their picture.
          Each gets its own label scope (what Field.Item uses, minus its need for a Field), so
          inside a Field every radio keeps its own id and the label names the group instead of
          checking the first star. */}
      {steps.map((step) => (
        <LabelableProvider key={step}>
          <Radio.Root
            value={step}
            aria-label={getLabel ? getLabel(step, max) : `${tidy(step)} star${step === 1 ? "" : "s"}`}
            className="sr-only"
          />
        </LabelableProvider>
      ))}
      <div
        ref={row}
        data-slot="rating-stars"
        aria-hidden
        onPointerDown={onPointerDown}
        onMouseDown={(event) => event.preventDefault()}
        onPointerMove={onPointerMove}
        onPointerUp={endDrag}
        onPointerCancel={endDrag}
        onPointerLeave={() => setPreview(null)}
        className={cn(
          "flex touch-none items-center gap-0.5 select-none pointer-coarse:h-11",
          disabled ? "cursor-not-allowed" : "cursor-pointer",
        )}
      >
        {stars.map((index) => (
          <RatingStar key={index} index={index} fraction={clamp(shown - index, 0, 1)} size={sizes[size]} icon={icon} tappable />
        ))}
      </div>
    </RadioGroup>
  );
}

export { Rating };
