import { HoverCard, HoverCardContent, HoverCardTrigger } from "@/registry/perception/ui/hover-card";

export default function HoverCardBasic() {
  return (
    <HoverCard>
      <HoverCardTrigger href="https://base-ui.com" className="rounded-sm text-sm font-medium underline decoration-foreground/30 underline-offset-4 transition-[text-decoration-color] duration-150 ease-out hover:decoration-foreground">
        Base UI
      </HoverCardTrigger>
      <HoverCardContent>
        Unstyled, accessible React components. Every PerceptionUI component is built on one.
      </HoverCardContent>
    </HoverCard>
  );
}
