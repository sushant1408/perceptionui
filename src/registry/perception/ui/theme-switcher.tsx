"use client";

import { Toggle } from "@base-ui/react/toggle";
import { ToggleGroup } from "@base-ui/react/toggle-group";
import { Monitor, Moon, Palette, Sun, type LucideIcon } from "lucide-react";
import { useLayoutEffect, useRef, useState, type CSSProperties } from "react";
import { cn } from "@/registry/perception/lib/utils";
import { Button } from "@/registry/perception/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuTrigger,
} from "@/registry/perception/ui/dropdown-menu";

const ICONS: Record<string, LucideIcon> = { system: Monitor, light: Sun, dark: Moon };
const NAMES: Record<string, string> = { system: "System", light: "Light", dark: "Dark" };

const iconFor = (theme: string) => ICONS[theme] ?? Palette;
const nameFor = (theme: string) => NAMES[theme] ?? theme.charAt(0).toUpperCase() + theme.slice(1);

// The icon swap: the leaving icon shrinks, turns away and blurs as the next one grows in.
const swap = "transition-[opacity,scale,rotate,filter] duration-200 ease-[cubic-bezier(0.32,0.72,0,1)] motion-reduce:transition-none";
const shown = "opacity-100 scale-100 rotate-0 blur-none";
const hidden = "opacity-0 scale-50 -rotate-90 blur-[2px]";
// Before the theme is known, the page's .dark class picks Sun or Moon, so the server HTML is right.
const unknownLight = "not-dark:opacity-100 dark:opacity-0 dark:scale-50 dark:-rotate-90 dark:blur-[2px]";
const unknownDark = "dark:opacity-100 not-dark:opacity-0 not-dark:scale-50 not-dark:-rotate-90 not-dark:blur-[2px]";

const sizes = {
  sm: { track: "h-7", item: "h-[22px] w-7", button: "icon-sm" },
  default: { track: "h-8", item: "h-[26px] w-8", button: "icon" },
} as const;

export interface ThemeSwitcherOwnProps {
  /**
   * The chosen theme, such as `"system"`, `"light"` or `"dark"`. Leave it `undefined` until it's known
   * (before hydration): the switcher then shows Light or Dark from the page's `.dark` class.
   */
  value: string | undefined;
  /** Called with the theme the visitor picked, and the event that picked it. */
  onValueChange: (theme: string, event: Event | undefined) => void;
  /**
   * `switch` is a row of icons with a sliding thumb; `menu` an icon button that opens the choices;
   * `cycle` one button that steps to the next theme.
   * @remarks `"switch" | "menu" | "cycle"`
   * @defaultValue "switch"
   */
  variant?: "switch" | "menu" | "cycle";
  /**
   * The themes to offer, in order. Names other than system, light and dark get a palette icon and
   * their own name, capitalized.
   * @defaultValue ["system", "light", "dark"]
   */
  themes?: string[];
  /** The theme on screen, `"light"` or `"dark"`. The menu's icon shows it, so System shows a sun or a moon. */
  resolvedTheme?: "light" | "dark";
  /**
   * 28px or 32px tall. On touch screens each choice grows to 44px.
   * @remarks `"sm" | "default"`
   * @defaultValue "default"
   */
  size?: "sm" | "default";
  disabled?: boolean;
  /** @defaultValue "Theme" */
  "aria-label"?: string;
  className?: string;
}

/** Every theme's icon in one cell, so they can cross-fade. `visible` is shown; `undefined` lets CSS pick. */
function IconStack({ themes, visible }: { themes: string[]; visible: string | undefined }) {
  return (
    <span className="inline-grid size-4 place-items-center [&>*]:[grid-area:1/1]">
      {themes.map((theme) => {
        const Icon = iconFor(theme);
        const look =
          visible !== undefined ? (theme === visible ? shown : hidden) : theme === "light" ? unknownLight : theme === "dark" ? unknownDark : hidden;
        return (
          <span key={theme} aria-hidden data-theme-icon={theme} className={cn("inline-flex", swap, look)}>
            <Icon className="size-4" />
          </span>
        );
      })}
    </span>
  );
}

/** The switch: one icon per theme on a track, with a thumb that slides to the chosen one. */
function ThemeSwitch({ value, onValueChange, themes, size, disabled, label, className }: Required<Pick<ThemeSwitcherOwnProps, "onValueChange" | "themes" | "size">> & Pick<ThemeSwitcherOwnProps, "value" | "disabled" | "className"> & { label: string }) {
  const track = useRef<HTMLDivElement>(null);
  const [thumb, setThumb] = useState<{ x: number; w: number } | null>(null);
  const [settled, setSettled] = useState(false);
  const known = value !== undefined && themes.includes(value);
  // A string, so a fresh `themes` array with the same names doesn't re-measure.
  const themeList = themes.join(",");

  useLayoutEffect(() => {
    const el = track.current;
    if (!el) return;
    const measure = () => {
      const options = [...el.querySelectorAll<HTMLElement>("[data-theme-option]")];
      const item = known ? options.find((option) => option.dataset.themeOption === value) : undefined;
      // Hidden tracks (display: none) measure 0 wide: no thumb until there's something to place.
      const next = item && item.offsetWidth > 0 ? { x: item.offsetLeft, w: item.offsetWidth } : null;
      setThumb((was) => (was && next && was.x === next.x && was.w === next.w ? was : next));
    };
    measure();
    // Re-measure when the track is shown, resized, or its items grow on touch screens.
    const observer = new ResizeObserver(measure);
    observer.observe(el);
    return () => observer.disconnect();
  }, [known, value, size, themeList]);

  // The thumb only slides once it has been placed, so it never glides in on page load.
  useLayoutEffect(() => {
    if (!thumb || settled) return;
    const frame = requestAnimationFrame(() => setSettled(true));
    return () => cancelAnimationFrame(frame);
  }, [thumb, settled]);

  return (
    <ToggleGroup
      ref={track}
      data-slot="theme-switcher"
      data-variant="switch"
      aria-label={label}
      value={known ? [value] : []}
      onValueChange={(next, details) => {
        const picked = next[0];
        if (picked !== undefined && picked !== value) onValueChange(picked, details.event);
      }}
      disabled={disabled}
      className={cn(
        "relative inline-flex w-fit items-center rounded-full bg-muted p-[3px] dark:bg-foreground/[0.07] text-muted-foreground pointer-coarse:h-auto",
        sizes[size].track,
        disabled && "opacity-50",
        className,
      )}
    >
      <span
        aria-hidden
        data-slot="theme-switcher-thumb"
        data-unknown={known ? undefined : ""}
        data-settled={settled ? "" : undefined}
        style={thumb ? ({ "--thumb-x": `${thumb.x - 3}px`, "--thumb-w": `${thumb.w}px` } as CSSProperties) : undefined}
        className={cn(
          "absolute top-[3px] bottom-[3px] left-[3px] w-(--thumb-w) translate-x-(--thumb-x) rounded-full bg-background shadow-[0_1px_2px_oklch(0_0_0/0.08),0_0_0_1px_oklch(0_0_0/0.04)] dark:bg-foreground/15 dark:shadow-none dark:ring-1 dark:ring-foreground/10",
          "data-settled:transition-[translate,width] data-settled:duration-[260ms] data-settled:ease-[cubic-bezier(0.32,0.72,0,1)] motion-reduce:transition-none",
          (!thumb || !known) && "opacity-0",
        )}
      />
      {themes.map((theme) => {
        const Icon = iconFor(theme);
        // Before the theme is known, Light and Dark take the pressed look from the page's .dark class.
        // A known value outside `themes` presses nothing.
        const guess =
          value !== undefined ? "" : theme === "light"
            ? "not-dark:text-foreground not-dark:bg-background not-dark:shadow-[0_1px_2px_oklch(0_0_0/0.08),0_0_0_1px_oklch(0_0_0/0.04)]"
            : theme === "dark"
              ? "dark:text-foreground dark:bg-foreground/15 dark:ring-1 dark:ring-foreground/10"
              : "";
        return (
          <Toggle
            key={theme}
            value={theme}
            data-theme-option={theme}
            aria-label={nameFor(theme)}
            className={cn(
              "relative z-10 inline-flex shrink-0 cursor-pointer items-center justify-center rounded-full transition-[color,outline-color,box-shadow] duration-150 ease-out hover:text-foreground data-pressed:text-foreground data-disabled:cursor-not-allowed pointer-coarse:h-11 pointer-coarse:w-11",
              "outline-1 -outline-offset-1 outline-transparent focus-visible:outline-ring focus-visible:ring-2 focus-visible:ring-ring/20",
              sizes[size].item,
              guess,
            )}
          >
            <Icon aria-hidden className="size-4" />
          </Toggle>
        );
      })}
    </ToggleGroup>
  );
}

/**
 * Shows and changes the theme. It only displays `value` and reports picks through `onValueChange`:
 * storing the theme and putting it on the page is up to your app or theme library. Three looks: a
 * `switch` of icons, a `menu`, or a `cycle` button.
 */
function ThemeSwitcher({
  value,
  onValueChange,
  variant = "switch",
  themes = ["system", "light", "dark"],
  resolvedTheme,
  size = "default",
  disabled,
  "aria-label": label = "Theme",
  className,
}: ThemeSwitcherOwnProps) {
  if (variant === "switch") {
    return <ThemeSwitch {...{ value, onValueChange, themes, size, disabled, label, className }} />;
  }

  if (variant === "cycle") {
    const at = value === undefined ? -1 : themes.indexOf(value);
    const next = themes[at === -1 ? 0 : (at + 1) % themes.length];
    const current = value === undefined ? undefined : at === -1 ? undefined : value;
    return (
      <Button
        type="button"
        variant="ghost"
        size={sizes[size].button}
        data-slot="theme-switcher-trigger"
        data-variant="cycle"
        disabled={disabled}
        aria-label={current ? `${label}: ${nameFor(current)}. Switch to ${nameFor(next)}.` : `${label}. Switch to ${nameFor(next)}.`}
        onClick={(event) => onValueChange(next, event.nativeEvent)}
        className={className}
      >
        <IconStack themes={themes} visible={current} />
      </Button>
    );
  }

  // The menu lists the themes with System last, the way people expect it.
  const listed = [...themes.filter((t) => t !== "system"), ...themes.filter((t) => t === "system")];
  const onScreen = resolvedTheme ?? (value !== undefined && themes.includes(value) && value !== "system" ? value : undefined);
  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        disabled={disabled}
        data-slot="theme-switcher-trigger"
        data-variant="menu"
        aria-label={value ? `${label}: ${nameFor(value)}` : label}
        render={<Button variant="ghost" size={sizes[size].button} className={className} />}
      >
        <IconStack themes={themes} visible={onScreen} />
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="min-w-36">
        <DropdownMenuRadioGroup value={value ?? ""} onValueChange={(next, details) => onValueChange(String(next), details.event)}>
          {listed.map((theme) => {
            const Icon = iconFor(theme);
            return (
              <DropdownMenuRadioItem key={theme} value={theme} closeOnClick>
                <Icon aria-hidden />
                {nameFor(theme)}
              </DropdownMenuRadioItem>
            );
          })}
        </DropdownMenuRadioGroup>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

export { ThemeSwitcher };
