import { CodeBlock } from "@/registry/perception/ui/code-block";

const code = `export function formatPrice(cents: number, currency = "USD") {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency,
  }).format(cents / 100);
}

formatPrice(129900); // "$1,299.00"`;

export default function CodeBlockLineNumbers() {
  return <CodeBlock code={code} lang="ts" lineNumbers className="w-full max-w-xl" />;
}
