import { CodeBlock } from "@/registry/perception/ui/code-block";

const code = `import { Button as BaseButton } from "@base-ui/react/button";

export function Button(props: BaseButton.Props) {
  return <BaseButton className="h-8 rounded-lg px-3 text-sm font-medium" {...props} />;
}`;

export default function CodeBlockFilename() {
  return <CodeBlock code={code} lang="tsx" filename="button.tsx" className="w-full max-w-xl" />;
}
