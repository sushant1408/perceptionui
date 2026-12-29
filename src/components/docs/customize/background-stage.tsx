import type { ReactNode } from "react";
import { Button } from "@/registry/perception/ui/button";
import type { Control } from "./types";

/**
 * Hides the demo's headline and button, to see the background alone. First in every background's
 * panel. It belongs to the demo, so it stays out of the props the panel gives the background.
 */
export const contentControl: Control = {
  kind: "toggle",
  prop: "content",
  label: "Show content",
  default: true,
  code: (source) =>
    source.replace(/^ {6}<div className="relative flex max-w-(?:md|2xs) [\s\S]*?^ {6}<\/div>\n/m, "").replace(/^import \{ Button \}.*\n/m, ""),
};

/** The shell every background demo draws in, for the Customize panels. Matches the `-demo` examples. */
export function BackgroundStage({ content = true, children }: { content?: boolean; children: ReactNode }) {
  return (
    <div className="relative flex h-[420px] w-full items-center justify-center overflow-hidden rounded-xl border bg-background">
      {children}
      {content && (
        <div className="relative flex max-w-md flex-col items-center gap-4 px-6 text-center">
          <h2 className="text-2xl font-semibold tracking-[-0.02em] text-balance sm:text-3xl">Motion that stays behind the content</h2>
          <p className="text-sm text-pretty text-muted-foreground">It fills its nearest positioned parent, takes no clicks and pauses when nobody can see it.</p>
          <Button>Get started</Button>
        </div>
      )}
    </div>
  );
}

const PLACES = {
  center: { stage: "items-center justify-center overflow-hidden rounded-xl border", content: "max-w-md flex-col items-center gap-4 px-6 text-center" },
  top: { stage: "items-start justify-center overflow-hidden rounded-xl border", content: "max-w-md flex-col items-center gap-4 px-6 pt-10 text-center" },
  left: { stage: "items-start overflow-hidden rounded-xl border sm:items-center", content: "max-w-2xs flex-col items-start gap-4 px-6 pt-10 text-left sm:px-10 sm:pt-0" },
};

/** The same shell for the backgrounds that never move, with the content where the drawing leaves room for it. */
export function StillStage({ content = true, place = "center", children }: { content?: boolean; place?: keyof typeof PLACES; children: ReactNode }) {
  return (
    <div className={`relative flex h-[420px] w-full ${PLACES[place].stage} bg-background`}>
      {children}
      {content && (
        <div className={`relative flex ${PLACES[place].content}`}>
          <h2 className="text-2xl font-semibold tracking-[-0.02em] text-balance sm:text-3xl">A background that holds still</h2>
          <p className="text-sm text-pretty text-muted-foreground">It fills its nearest positioned parent, takes no clicks and needs no JavaScript.</p>
          <Button>Get started</Button>
        </div>
      )}
    </div>
  );
}
