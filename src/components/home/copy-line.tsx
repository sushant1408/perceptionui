"use client";

import { Check, Copy } from "lucide-react";
import { useState } from "react";
import { Button } from "@/registry/perception/ui/button";

/** A one-line command or snippet, with a copy button that confirms for 1.5s. */
export function CopyLine({ text, label = "Copy command", className = "" }: { text: string; label?: string; className?: string }) {
  const [copied, setCopied] = useState(false);
  const copy = () => {
    void navigator.clipboard?.writeText(text).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    });
  };
  return (
    <div className={`flex min-w-0 items-center justify-between gap-3 rounded-lg bg-background py-1.5 pr-1.5 pl-4 inset-ring inset-ring-foreground/10 ${className}`}>
      <code className="min-w-0 overflow-x-auto font-mono text-sm whitespace-pre text-muted-foreground">{text}</code>
      <Button variant="ghost" size="icon-sm" aria-label={copied ? "Copied" : label} onClick={copy}>
        {copied ? <Check aria-hidden /> : <Copy aria-hidden />}
      </Button>
    </div>
  );
}
