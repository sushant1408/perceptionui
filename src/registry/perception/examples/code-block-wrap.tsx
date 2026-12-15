import { CodeBlock } from "@/registry/perception/ui/code-block";

const code = `<button className="inline-flex h-8 items-center justify-center gap-1.5 rounded-lg bg-primary px-3 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90 focus-visible:outline-2 focus-visible:outline-offset-2 disabled:pointer-events-none disabled:opacity-50">
  Save changes
</button>`;

export default function CodeBlockWrap() {
  return <CodeBlock code={code} lang="html" wrap className="w-full max-w-xl" />;
}
