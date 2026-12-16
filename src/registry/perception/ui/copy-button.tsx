"use client";

import { Check, Copy } from "lucide-react";
import { type ReactNode, useEffect, useRef, useState } from "react";
import { cn } from "@/registry/perception/lib/utils";
import { Button, type ButtonProps } from "@/registry/perception/ui/button";

export interface CopyButtonOwnProps {
  /** What to copy. A function is called at click time, so it can read the latest value. */
  value: string | (() => string | Promise<string>);
  /**
   * The icon before copying. `false` makes a text button whose label swaps to `copiedLabel`.
   * @defaultValue `<Copy />`
   */
  icon?: ReactNode | false;
  /**
   * The icon once copied.
   * @defaultValue `<Check />`
   */
  copiedIcon?: ReactNode;
  /**
   * Shown in place of the label on a text button, and announced to screen readers on every kind.
   * @defaultValue "Copied"
   */
  copiedLabel?: string;
  /**
   * How long the copied state lasts, in ms.
   * @defaultValue 1500
   */
  timeout?: number;
  /**
   * Which side of the label the icon sits on.
   * @remarks `"start" | "end"`
   * @defaultValue "start"
   */
  iconPosition?: "start" | "end";
  /** Called with the copied text once the clipboard has it. */
  onCopy?: (text: string) => void;
  /** Called when the clipboard refuses, or there is none (plain http, some webviews). */
  onCopyError?: (error: unknown) => void;
}

// Both states stay mounted and stack in one grid cell, so they cross-fade and a second click mid-swap
// reverses it smoothly. 200ms on the house ease, scale and blur for the icons; instant with reduced motion.
const swap =
  "[grid-area:1/1] transition-[opacity,scale,translate,filter] duration-200 ease-[cubic-bezier(0.32,0.72,0,1)] motion-reduce:transition-none";
const shown = "group-data-copied/copy-button:opacity-0 group-data-copied/copy-button:scale-50 group-data-copied/copy-button:blur-[2px]";
const hidden =
  "scale-50 opacity-0 blur-[2px] group-data-copied/copy-button:scale-100 group-data-copied/copy-button:opacity-100 group-data-copied/copy-button:blur-none";

// Labels slide 4px instead of shrinking, which would make text jump.
const labelShown =
  "group-data-copied/copy-button:-translate-y-1 group-data-copied/copy-button:opacity-0 group-data-copied/copy-button:blur-[2px]";
const labelHidden =
  "translate-y-1 opacity-0 blur-[2px] group-data-copied/copy-button:translate-y-0 group-data-copied/copy-button:opacity-100 group-data-copied/copy-button:blur-none";

/**
 * A button that copies text and confirms it: an icon that swaps to a check, a label beside it, or a
 * label that swaps to "Copied". Takes every Button prop, including `variant` and `size`.
 */
function CopyButton({
  value,
  icon,
  copiedIcon,
  iconPosition = "start",
  copiedLabel = "Copied",
  timeout = 1500,
  onCopy,
  onCopyError,
  variant = "ghost",
  size,
  children,
  className,
  onClick,
  ...props
}: CopyButtonOwnProps & Omit<ButtonProps, "value">) {
  const [copied, setCopied] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  useEffect(() => () => clearTimeout(timer.current), []);

  const hasLabel = children != null && children !== false;
  const textOnly = icon === false;

  const copy = () => {
    // Starting from a resolved promise turns a missing clipboard into a rejection rather than a throw.
    Promise.resolve()
      .then(() => (typeof value === "function" ? value() : value))
      .then(async (text) => {
        await navigator.clipboard.writeText(text);
        setCopied(true);
        clearTimeout(timer.current);
        timer.current = setTimeout(() => setCopied(false), timeout);
        onCopy?.(text);
      })
      .catch((error: unknown) => onCopyError?.(error));
  };

  const iconSwap = textOnly ? null : (
    <span aria-hidden className="inline-grid shrink-0 place-items-center">
      <span data-slot="copy-button-copy" className={cn(swap, "inline-flex", shown)}>
        {icon ?? <Copy />}
      </span>
      <span data-slot="copy-button-copied" className={cn(swap, "inline-flex", hidden)}>
        {copiedIcon ?? <Check />}
      </span>
    </span>
  );

  return (
    <Button
      data-slot="copy-button"
      data-copied={copied ? "" : undefined}
      variant={variant}
      size={size ?? (hasLabel ? "default" : "icon")}
      aria-label={hasLabel ? undefined : (props["aria-label"] ?? "Copy")}
      className={(state) => cn("group/copy-button", typeof className === "function" ? className(state) : className)}
      onClick={(event) => {
        onClick?.(event);
        copy();
      }}
      {...props}
    >
      {iconPosition === "start" && iconSwap}
      {hasLabel && textOnly ? (
        // The wider of the two labels sets the width, so the button never resizes.
        <span className="inline-grid">
          <span data-slot="copy-button-label" aria-hidden={copied || undefined} className={cn(swap, labelShown)}>
            {children}
          </span>
          <span data-slot="copy-button-copied-label" aria-hidden={copied ? undefined : true} className={cn(swap, labelHidden)}>
            {copiedLabel}
          </span>
        </span>
      ) : (
        children
      )}
      {iconPosition === "end" && iconSwap}
      <span aria-live="polite" className="sr-only">
        {copied ? copiedLabel : ""}
      </span>
    </Button>
  );
}

export { CopyButton };
