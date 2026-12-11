"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";

/**
 * The stage a docs example renders on. Replay remounts the example (resetting its state) and
 * presses its first button, so the entrance plays again without hunting for the trigger.
 */
export function PreviewStage({ children, replay = false }: { children: ReactNode; replay?: boolean }) {
  const example = useRef<HTMLDivElement>(null);
  const [run, setRun] = useState(0);

  useEffect(() => {
    if (run > 0) example.current?.querySelector<HTMLElement>("button")?.click();
  }, [run]);

  return (
    // Fills the tab panel, which already draws the frame and its rounded corners.
    <div className="not-prose relative flex min-h-72 items-center justify-center px-6 py-12">
      <div key={run} ref={example} className="flex flex-wrap items-center justify-center gap-3">
        {children}
      </div>
      {replay && (
        <button
          type="button"
          aria-label="Replay"
          title="Replay"
          onClick={() => setRun((n) => n + 1)}
          className="absolute top-2 right-2 inline-flex size-8 touch-manipulation items-center justify-center rounded-lg text-muted-foreground transition-[background-color,color,scale] duration-150 ease-out before:absolute before:-inset-1 hover:bg-accent hover:text-foreground active:scale-[0.97] pointer-coarse:before:-inset-1.5"
        >
          <svg aria-hidden viewBox="0 0 16 16" className="size-4" fill="none" stroke="currentColor" strokeWidth={1.5} strokeLinecap="round" strokeLinejoin="round">
            <path d="M13.5 8a5.5 5.5 0 1 1-1.6-3.9" />
            <path d="M13.5 2.5v3h-3" />
          </svg>
        </button>
      )}
    </div>
  );
}
