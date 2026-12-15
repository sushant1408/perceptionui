import { Highlight } from "@/registry/perception/ui/highlight";

export default function HighlightDemo() {
  return (
    <p className="max-w-md text-sm leading-6 text-muted-foreground">
      <Highlight
        text="Every component is built on Base UI, so it is accessible by default: keyboard, focus and screen readers work before you write a line of styling."
        query="accessible"
      />
    </p>
  );
}
