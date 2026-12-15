import { HoverCard, HoverCardContent, HoverCardTrigger } from "@/registry/perception/ui/hover-card";

const delays = [0, 300, 1000];

export default function HoverCardTriggerDelays() {
  return (
    <div className="flex flex-wrap gap-6">
      {delays.map((delay) => (
        <HoverCard key={delay}>
          <HoverCardTrigger href="https://perceptionui.dev" delay={delay} closeDelay={100} className="rounded-sm text-sm font-medium underline decoration-foreground/30 underline-offset-4 transition-[text-decoration-color] duration-150 ease-out hover:decoration-foreground">
            {delay}ms
          </HoverCardTrigger>
          <HoverCardContent className="w-56">
            Opened after {delay}ms of hovering. The default is 600ms, so a passing cursor does not set it off.
          </HoverCardContent>
        </HoverCard>
      ))}
    </div>
  );
}
