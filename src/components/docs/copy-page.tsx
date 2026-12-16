"use client";

import { CopyButton } from "@/registry/perception/ui/copy-button";

/** Copies the page as Markdown, for pasting into an AI tool or an issue. */
export function CopyPageButton({ markdown }: { markdown: string }) {
  return (
    <CopyButton value={markdown} variant="outline" className="shrink-0">
      Copy page
    </CopyButton>
  );
}
