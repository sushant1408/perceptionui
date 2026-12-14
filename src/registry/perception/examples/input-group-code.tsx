"use client";

import { Check, Copy, FileCode, Play } from "lucide-react";
import { useEffect, useState, type FormEvent } from "react";
import { InputGroup, InputGroupAddon, InputGroupButton, InputGroupText, InputGroupTextarea } from "@/registry/perception/ui/input-group";

const START = `const greet = (name) => \`Hello, \${name}\`;\n\nconsole.log(greet("Ada"));`;

export default function InputGroupCode() {
  const [code, setCode] = useState(START);
  const [copied, setCopied] = useState(false);
  const [ran, setRan] = useState<string | null>(null);

  useEffect(() => {
    if (!copied) return;
    const timer = setTimeout(() => setCopied(false), 1500);
    return () => clearTimeout(timer);
  }, [copied]);

  function run(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setRan(`Ran ${code.split("\n").length} lines`);
  }

  return (
    <form onSubmit={run} className="w-full max-w-md">
      <InputGroup>
        <InputGroupAddon align="block-start" className="border-b border-input pb-2">
          <InputGroupText className="text-[13px] pointer-fine:text-[13px]">
            <FileCode aria-hidden />
            greet.js
          </InputGroupText>
          <InputGroupButton
            size="icon-xs"
            aria-label={copied ? "Copied" : "Copy code"}
            onClick={async () => {
              await navigator.clipboard?.writeText(code);
              setCopied(true);
            }}
          >
            {copied ? <Check aria-hidden /> : <Copy aria-hidden />}
          </InputGroupButton>
        </InputGroupAddon>
        <InputGroupTextarea
          aria-label="Code"
          value={code}
          onChange={(event) => setCode(event.target.value)}
          spellCheck={false}
          autoCapitalize="none"
          className="font-mono text-[13px] pointer-fine:text-[13px]"
        />
        <InputGroupAddon align="block-end" className="border-t border-input pt-2">
          <InputGroupText role="status" className="text-[13px] tabular-nums pointer-fine:text-[13px]">
            {ran ?? `${code.split("\n").length} lines`}
          </InputGroupText>
          <InputGroupButton type="submit" variant="default">
            <Play aria-hidden data-icon="inline-start" />
            Run
          </InputGroupButton>
        </InputGroupAddon>
      </InputGroup>
    </form>
  );
}
