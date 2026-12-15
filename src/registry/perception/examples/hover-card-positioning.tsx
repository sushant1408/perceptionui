import { HoverCard, HoverCardContent, HoverCardTrigger } from "@/registry/perception/ui/hover-card";

const placements = [
  { side: "bottom", align: "start" },
  { side: "bottom", align: "end" },
  { side: "top", align: "center" },
  { side: "right", align: "start" },
] as const;

export default function HoverCardPositioning() {
  return (
    <div className="flex flex-wrap gap-6">
      {placements.map(({ side, align }) => (
        <HoverCard key={side + align}>
          <HoverCardTrigger href="https://perceptionui.dev" className="rounded-sm text-sm font-medium underline decoration-foreground/30 underline-offset-4 transition-[text-decoration-color] duration-150 ease-out hover:decoration-foreground">
            {side} {align}
          </HoverCardTrigger>
          <HoverCardContent side={side} align={align} className="w-52">
            side=&quot;{side}&quot; align=&quot;{align}&quot;
          </HoverCardContent>
        </HoverCard>
      ))}
    </div>
  );
}
