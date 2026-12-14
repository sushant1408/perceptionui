"use client";

import { Check, Copy, Star } from "lucide-react";
import { useEffect, useState } from "react";
import { InputGroup, InputGroupAddon, InputGroupButton, InputGroupInput } from "@/registry/perception/ui/input-group";

const REGISTRY_URL = "https://perceptionui.dev/r/button.json";

export default function InputGroupButtonExample() {
  const [copied, setCopied] = useState(false);
  const [favorite, setFavorite] = useState(false);

  useEffect(() => {
    if (!copied) return;
    const timer = setTimeout(() => setCopied(false), 1500);
    return () => clearTimeout(timer);
  }, [copied]);

  return (
    <div className="flex w-full max-w-sm flex-col gap-4">
      <InputGroup>
        <InputGroupInput aria-label="Registry URL" readOnly value={REGISTRY_URL} />
        <InputGroupAddon align="inline-end">
          <InputGroupButton
            size="icon-xs"
            aria-label={copied ? "Copied" : "Copy URL"}
            onClick={async () => {
              await navigator.clipboard?.writeText(REGISTRY_URL);
              setCopied(true);
            }}
          >
            {copied ? <Check aria-hidden /> : <Copy aria-hidden />}
          </InputGroupButton>
        </InputGroupAddon>
      </InputGroup>
      <InputGroup>
        <InputGroupInput aria-label="Saved search" defaultValue="Dialogs with forms" />
        <InputGroupAddon align="inline-end">
          <InputGroupButton
            size="icon-xs"
            aria-label="Favorite"
            aria-pressed={favorite}
            onClick={() => setFavorite((on) => !on)}
            className="aria-pressed:text-primary aria-pressed:[&_svg]:fill-current"
          >
            <Star aria-hidden />
          </InputGroupButton>
        </InputGroupAddon>
      </InputGroup>
      <form role="search" onSubmit={(event) => event.preventDefault()}>
        <InputGroup>
          <InputGroupInput type="search" aria-label="Search" placeholder="Type to search..." />
          <InputGroupAddon align="inline-end">
            <InputGroupButton type="submit" variant="secondary">
              Search
            </InputGroupButton>
          </InputGroupAddon>
        </InputGroup>
      </form>
    </div>
  );
}
