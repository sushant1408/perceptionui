import { CalendarDays } from "lucide-react";
import { Avatar, AvatarFallback, AvatarImage } from "@/registry/perception/ui/avatar";
import { HoverCard, HoverCardContent, HoverCardTrigger } from "@/registry/perception/ui/hover-card";

export default function HoverCardDemo() {
  return (
    <HoverCard>
      <HoverCardTrigger
        href="https://perceptionui.dev"
        className="rounded-sm text-sm font-medium underline decoration-foreground/30 underline-offset-4 transition-[text-decoration-color] duration-150 ease-out hover:decoration-foreground"
      >
        @perception-labs
      </HoverCardTrigger>
      <HoverCardContent className="w-80">
        <div className="flex gap-4">
          <Avatar>
            <AvatarImage src="https://perceptionui.dev/icon.svg" alt="" />
            <AvatarFallback delay={600}>PL</AvatarFallback>
          </Avatar>
          <div className="flex min-w-0 flex-col gap-1">
            <p className="font-medium">Perception Labs</p>
            <p className="text-pretty text-muted-foreground">
              Components, blocks and templates for websites that refuse to be boring. Built on Base UI and Tailwind.
            </p>
            <p className="mt-1 flex items-center gap-1.5 text-xs text-muted-foreground">
              <CalendarDays aria-hidden className="size-3.5" />
              Joined December 2025
            </p>
          </div>
        </div>
      </HoverCardContent>
    </HoverCard>
  );
}
