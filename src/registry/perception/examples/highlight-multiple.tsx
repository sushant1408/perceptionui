import { Highlight } from "@/registry/perception/ui/highlight";

export default function HighlightMultiple() {
  return (
    <p className="max-w-md text-sm leading-6 text-muted-foreground">
      <Highlight
        text="A design system is more than a component library: it is the shared language a team uses to design, build and ship."
        query={["design", "system"]}
      />
    </p>
  );
}
