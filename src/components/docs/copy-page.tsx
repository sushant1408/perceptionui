"use client";

import { Check, Copy } from "lucide-react";
import { useEffect, useRef, useState } from "react";

/** Copies the page as Markdown, for pasting into an AI tool or an issue. */
export function CopyPageButton({ markdown }: { markdown: string }) {
  const [copied, setCopied] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  useEffect(() => () => clearTimeout(timer.current), []);

  async function copy() {
    await navigator.clipboard.writeText(markdown);
    setCopied(true);
    clearTimeout(timer.current);
    timer.current = setTimeout(() => setCopied(false), 1500);
  }

  return (
    <button
      type="button"
      onClick={copy}
      className="relative inline-flex h-8 shrink-0 touch-manipulation items-center gap-1.5 rounded-lg px-2.5 text-[13px] text-fd-muted-foreground shadow-[0_0_0_1px_var(--border)] transition-[background-color,color,scale] duration-150 ease-out before:absolute before:-inset-1 hover:bg-fd-accent hover:text-fd-foreground active:scale-[0.97] pointer-coarse:before:-inset-1.5"
    >
      {copied ? (
        <Check aria-hidden className="size-3.5" strokeWidth={1.75} />
      ) : (
        <Copy aria-hidden className="size-3.5" strokeWidth={1.75} />
      )}
      Copy page
      <span aria-live="polite" className="sr-only">
        {copied ? "Copied" : ""}
      </span>
    </button>
  );
}
