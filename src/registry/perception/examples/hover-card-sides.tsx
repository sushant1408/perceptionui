import { HoverCard, HoverCardContent, HoverCardTrigger } from "@/registry/perception/ui/hover-card";

const sides = ["top", "right", "bottom", "left"] as const;

export default function HoverCardSides() {
  return (
    <div className="flex flex-wrap gap-6">
      {sides.map((side) => (
        <HoverCard key={side}>
          <HoverCardTrigger href="https://perceptionui.dev" className="rounded-sm text-sm font-medium underline decoration-foreground/30 underline-offset-4 transition-[text-decoration-color] duration-150 ease-out hover:decoration-foreground capitalize">
            {side}
          </HoverCardTrigger>
          <HoverCardContent side={side} className="w-48">
            Opens on the {side}. It flips when there is no room.
          </HoverCardContent>
        </HoverCard>
      ))}
    </div>
  );
}
