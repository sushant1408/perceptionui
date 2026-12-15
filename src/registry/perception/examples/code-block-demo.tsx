import { CodeBlock } from "@/registry/perception/ui/code-block";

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

export default function CodeBlockDemo() {
  return <CodeBlock code={code} lang="tsx" className="w-full max-w-xl" />;
}
