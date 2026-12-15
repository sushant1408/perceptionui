"use client";

import { CalendarDays } from "lucide-react";
import { Avatar, AvatarFallback, AvatarImage } from "@/registry/perception/ui/avatar";
import { HoverCard, HoverCardContent, HoverCardTrigger } from "@/registry/perception/ui/hover-card";
import { unless } from "./code";
import type { ControlsDef } from "./types";

type PlaygroundProps = {
  side: "top" | "right" | "bottom" | "left";
  align: "start" | "center" | "end";
};

/** The Hover Card demo with the panel's values. At defaults it renders exactly `hover-card-demo.tsx`. */
function HoverCardPlayground({ side, align }: PlaygroundProps) {
  return (
    <HoverCard>
      <HoverCardTrigger
        href="https://perceptionui.dev"
        className="text-sm font-medium underline decoration-foreground/30 underline-offset-4 hover:decoration-foreground"
      >
        @perception-labs
      </HoverCardTrigger>
      <HoverCardContent
        side={side === "bottom" ? undefined : side}
        align={align === "center" ? undefined : align}
        className="w-80"
      >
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

export const hoverCardControls: ControlsDef = {
  controls: [
    { kind: "select", prop: "side", label: "Side", options: ["top", "right", "bottom", "left"], default: "bottom", code: [{ tag: "HoverCardContent", value: unless("bottom") }] },
    { kind: "select", prop: "align", label: "Align", options: ["start", "center", "end"], default: "center", code: [{ tag: "HoverCardContent", value: unless("center") }] },
  ],
  render: (values) => (
    <HoverCardPlayground side={values.side as PlaygroundProps["side"]} align={values.align as PlaygroundProps["align"]} />
  ),
};
