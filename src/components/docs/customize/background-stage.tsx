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
    source.replace(/^ {6}<div className="relative flex max-w-md[\s\S]*?^ {6}<\/div>\n/m, "").replace(/^import \{ Button \}.*\n/m, ""),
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
