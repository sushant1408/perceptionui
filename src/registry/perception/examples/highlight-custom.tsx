import { Highlight } from "@/registry/perception/ui/highlight";

export default function HighlightCustom() {
  return (
    <p className="max-w-md text-sm leading-6 text-muted-foreground">
      <Highlight
        text="Ship the release notes on Thursday, after the accessibility review signs off."
        query="Thursday"
        markClassName="bg-transparent text-foreground underline decoration-primary decoration-2 underline-offset-4"
      />
    </p>
  );
}
