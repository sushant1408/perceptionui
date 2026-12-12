"use client";

import { Check, Copy } from "lucide-react";
import { useEffect, useState } from "react";
import { InputGroup, InputGroupAddon, InputGroupButton, InputGroupInput, InputGroupText } from "@/registry/perception/ui/input-group";
import { Label } from "@/registry/perception/ui/label";

export default function InputGroupDemo() {
  const [slug, setSlug] = useState("perception-labs");
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!copied) return;
    const timer = setTimeout(() => setCopied(false), 1500);
    return () => clearTimeout(timer);
  }, [copied]);

  async function copy() {
    await navigator.clipboard?.writeText(`https://perceptionui.dev/${slug}`);
    setCopied(true);
  }

  return (
    <div className="flex w-full max-w-sm flex-col gap-2">
      <Label htmlFor="input-group-demo-slug">Workspace URL</Label>
      <InputGroup>
        <InputGroupAddon>
          <InputGroupText>perceptionui.dev/</InputGroupText>
        </InputGroupAddon>
        <InputGroupInput
          id="input-group-demo-slug"
          value={slug}
          onChange={(event) => setSlug(event.target.value)}
          autoComplete="off"
          autoCapitalize="none"
          spellCheck={false}
        />
        <InputGroupAddon align="inline-end">
          <InputGroupButton size="icon-xs" aria-label={copied ? "Copied" : "Copy workspace URL"} onClick={copy}>
            {copied ? <Check aria-hidden /> : <Copy aria-hidden />}
          </InputGroupButton>
        </InputGroupAddon>
      </InputGroup>
    </div>
  );
}
