import {
  AstroDark,
  AstroLight,
  Bun,
  GitHubDark,
  GitHubLight,
  NPM,
  Nextjs,
  PnpmDark,
  PnpmLight,
  ReactRouter,
  TanStackDark,
  TanStackLight,
  Vite,
  Yarn,
} from "@ridemountainpig/svgl-react";
import type { ComponentType, SVGProps } from "react";
import { cn } from "@/registry/perception/lib/utils";

type Logo = ComponentType<SVGProps<SVGSVGElement>>;

// Full-color brand logos from svgl (https://svgl.app). Some come in a light-page and a dark-page
// version: both render and CSS shows the one for the theme, so the server HTML is already right.
const logos = {
  next: [Nextjs],
  "react-router": [ReactRouter],
  vite: [Vite],
  "tanstack-start": [TanStackLight, TanStackDark],
  astro: [AstroLight, AstroDark],
  npm: [NPM],
  pnpm: [PnpmLight, PnpmDark],
  yarn: [Yarn],
  bun: [Bun],
  github: [GitHubLight, GitHubDark],
} satisfies Record<string, [Logo] | [Logo, Logo]>;

export type BrandName = keyof typeof logos;

/**
 * A brand's own logo, in its colors. Decorative: name the brand in text beside it. `on="light"` always
 * uses the light-page version, for a logo on a white tile.
 */
export function BrandLogo({ name, on = "page", className = "size-4" }: { name: BrandName; on?: "page" | "light"; className?: string }) {
  const [light, dark] = logos[name] as [Logo, Logo?];
  if (!dark || on === "light") {
    const Only = light;
    return <Only aria-hidden data-slot="brand-logo" className={cn("shrink-0", className)} />;
  }
  const Light = light;
  const Dark = dark;
  return (
    <span aria-hidden data-slot="brand-logo" className={cn("inline-grid shrink-0 [&>*]:[grid-area:1/1] [&>*]:size-full", className)}>
      <Light className="dark:hidden" />
      <Dark className="not-dark:hidden" />
    </span>
  );
}
