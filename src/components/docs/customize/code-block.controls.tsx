"use client";

import { CodeBlock } from "@/registry/perception/ui/code-block";
import type { ControlsDef } from "./types";

const code = `import { useState } from "react";
import { Button } from "@/components/ui/button";

export function Counter() {
  const [count, setCount] = useState(0);

  return (
    <Button variant="outline" onClick={() => setCount(count + 1)}>
      Clicked {count} times
    </Button>
  );
}`;

/** The Code Block demo with the panel's values. At defaults it renders exactly `code-block-demo.tsx`. */
export const codeBlockControls: ControlsDef = {
  controls: [
    { kind: "toggle", prop: "lineNumbers", label: "Line numbers", default: false, code: [{ tag: "CodeBlock" }] },
    { kind: "toggle", prop: "wrap", label: "Wrap", default: false, code: [{ tag: "CodeBlock" }] },
    {
      kind: "toggle",
      prop: "filename",
      label: "File name",
      default: false,
      code: [{ tag: "CodeBlock", value: (c) => (c ? "example.tsx" : null) }],
    },
  ],
  render: (values) => (
    <CodeBlock
      code={code}
      lang="tsx"
      className="w-full max-w-xl"
      lineNumbers={values.lineNumbers ? true : undefined}
      wrap={values.wrap ? true : undefined}
      filename={values.filename ? "example.tsx" : undefined}
    />
  ),
};
