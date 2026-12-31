"use client";

import { toProps } from "@/lib/gradient/code";
import { type Gradient, THEME_BACKGROUND } from "@/lib/gradient/model";
import { isLightBehindWords } from "@/lib/gradient/raster";
import { cn } from "@/registry/perception/lib/utils";
import { Button } from "@/registry/perception/ui/button";
import { GradientBackground } from "@/registry/perception/ui/gradient-background";

// The edge is drawn over the gradient, so it shows on any color.
const frame =
  "relative overflow-hidden rounded-2xl bg-background text-foreground after:pointer-events-none after:absolute after:inset-0 after:rounded-[inherit] after:shadow-[inset_0_0_0_1px_var(--border)]";

/** The gradient doing its job: behind a hero and a card, in both themes when it follows the theme. */
export function GradientPreviews({ gradient }: { gradient: Gradient }) {
  const follows = gradient.type === "mesh" && gradient.backgroundColor === THEME_BACKGROUND;
  const props = toProps(gradient);
  // Muted text is made for a plain surface. Over color, the words keep more of their strength.
  const quiet = follows ? "text-muted-foreground" : "text-foreground/80";
  const themes = follows ? (["dark", "light"] as const) : [isLightBehindWords(gradient, gradient.backgroundColor === THEME_BACKGROUND ? "#000000" : gradient.backgroundColor) ? ("light" as const) : ("dark" as const)];
  return (
    <section aria-labelledby="gradient-in-place" className="flex flex-col gap-6">
      <div className="flex flex-col gap-2">
        <h2 id="gradient-in-place" className="text-2xl font-semibold tracking-[-0.03em]">
          See it in place
        </h2>
        <p className="max-w-[65ch] text-pretty text-muted-foreground">Check that the words stay easy to read. If they don&apos;t, move a color away.</p>
      </div>
      {/* Pictures of a page: nothing in them can be used. */}
      <div inert className="flex flex-col gap-4">
        {themes.map((theme) => (
          <div key={theme} data-theme={theme} className={cn("grid gap-4 md:grid-cols-[minmax(0,2.4fr)_minmax(0,1fr)]", theme === "dark" && "dark")}>
            <div className={cn(frame, "flex h-80 items-center")}>
              <GradientBackground {...props} />
              <div className="relative flex max-w-sm flex-col items-start gap-4 px-6 sm:px-10">
                <p className="text-2xl font-semibold tracking-[-0.03em] text-balance sm:text-3xl">Plan the week in one sitting</p>
                <p className={`text-sm text-pretty ${quiet}`}>Drop in what you have to do, and see where it fits.</p>
                <Button>Start planning</Button>
              </div>
            </div>
            <div className={cn(frame, "flex h-56 flex-col justify-end p-5 md:h-80")}>
              <GradientBackground {...props} />
              <p className="relative font-medium">Team plan</p>
              <p className={`relative text-sm ${quiet}`}>Renews on 1 March</p>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
