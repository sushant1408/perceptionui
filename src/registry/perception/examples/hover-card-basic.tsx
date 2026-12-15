import { HoverCard, HoverCardContent, HoverCardTrigger } from "@/registry/perception/ui/hover-card";

export default function HoverCardBasic() {
  return (
    <HoverCard>
      <HoverCardTrigger href="https://base-ui.com" className="text-sm font-medium underline decoration-foreground/30 underline-offset-4 hover:decoration-foreground">
        Base UI
      </HoverCardTrigger>
      <HoverCardContent>
        Unstyled, accessible React components. Every PerceptionUI component is built on one.
      </HoverCardContent>
    </HoverCard>
  );
}
