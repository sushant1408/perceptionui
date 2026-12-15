import { readFileSync } from "node:fs";
import { parseOklch, type Oklch } from "./contrast";

/**
 * The theme's role colors (background, foreground, primary...) read from `globals.css`, for tests
 * that check contrast. Node only.
 */

const css = () => readFileSync("src/app/globals.css", "utf8");

/** Declarations (`--name: value`) inside the first block whose selector matches. */
export function declarations(selector: RegExp, source = css()): Record<string, string> {
  const match = source.match(new RegExp(`${selector.source}\\s*\\{([^}]*)\\}`));
  if (!match) throw new Error(`No block for ${selector}`);
  return Object.fromEntries([...match[1].matchAll(/--([\w-]+)\s*:\s*([^;]+);/g)].map((m) => [m[1], m[2].trim()]));
}

/** Every role color of a theme, resolved through the scale to OKLCH. */
export function themeColors(theme: "dark" | "light"): Record<string, Oklch> {
  const source = css();
  const scale = declarations(/@theme/, source);
  const block =
    theme === "dark"
      ? declarations(/:root,\s*\[data-theme="dark"\]/, source)
      : declarations(/\[data-theme="light"\]/, source);
  // A token may point at a scale step or at another token in the same block.
  const value = (raw: string): string => {
    const ref = raw.match(/^var\(--([\w-]+)\)$/);
    if (!ref) return raw;
    if (block[ref[1]]) return value(block[ref[1]]);
    const step = scale[ref[1]];
    if (!step) throw new Error(`Unresolved ${raw}`);
    return step;
  };
  return Object.fromEntries(
    Object.entries(block)
      .filter(([, raw]) => !raw.includes("var(--font"))
      .map(([name, raw]) => [name, parseOklch(value(raw))]),
  );
}
