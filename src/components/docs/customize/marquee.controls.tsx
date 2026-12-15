"use client";

import { Anchor, Bird, Gem, Leaf, Orbit, Star, Sun, Wind } from "lucide-react";
import { Marquee, MarqueeContent, MarqueeFade, MarqueeItem, MarqueePause } from "@/registry/perception/ui/marquee";
import { addImport } from "./code";
import type { ControlsDef } from "./types";

const logos = [
  { name: "Northwind", icon: Wind },
  { name: "Lumen", icon: Sun },
  { name: "Orbitly", icon: Orbit },
  { name: "Fieldnote", icon: Leaf },
  { name: "Quartz", icon: Gem },
  { name: "Harbor", icon: Anchor },
  { name: "Kestrel", icon: Bird },
  { name: "Polaris", icon: Star },
];

// Up and down need a height to run in; across needs a width.
const box = (direction: string) => (direction === "up" || direction === "down" ? "h-72 w-full max-w-xs" : "w-full max-w-xl");

/** The logo Marquee with the panel's direction, speed, hover and fade. At defaults it renders exactly `marquee-demo.tsx`. */
export const marqueeControls: ControlsDef = {
  controls: [
    {
      kind: "select",
      prop: "direction",
      label: "Direction",
      options: ["left", "right", "up", "down"],
      default: "left",
      code: [{ tag: "Marquee" }, { tag: "Marquee", prop: "className", value: (choice) => box(String(choice)) }],
    },
    { kind: "slider", prop: "speed", label: "Speed", min: 10, max: 120, step: 10, default: 40, code: [{ tag: "Marquee" }] },
    {
      kind: "toggle",
      prop: "pauseOnHover",
      label: "Pause on hover",
      default: true,
      code: [{ tag: "Marquee", value: (choice) => (choice ? null : false) }],
    },
    {
      kind: "toggle",
      prop: "fade",
      label: "Fade edges",
      default: false,
      code: (source, choice) =>
        choice
          ? addImport(source, "@/registry/perception/ui/marquee", "MarqueeFade").replace(
              /(\n(\s*)<Marquee\b[^>]*>\n)/,
              (_, open: string, indent: string) => `${open}${indent}  <MarqueeFade />\n`,
            )
          : source,
    },
  ],
  render: (values) => {
    const direction = String(values.direction) as "left" | "right" | "up" | "down";
    return (
      <Marquee
        aria-label="Customer logos"
        direction={direction === "left" ? undefined : direction}
        speed={values.speed === 40 ? undefined : Number(values.speed)}
        pauseOnHover={values.pauseOnHover ? undefined : false}
        className={box(direction)}
      >
        {values.fade ? <MarqueeFade /> : null}
        <MarqueeContent>
          {logos.map(({ name, icon: Icon }) => (
            <MarqueeItem key={name} className="flex items-center gap-2 text-muted-foreground">
              <Icon aria-hidden="true" className="size-5" />
              <span className="text-lg font-semibold tracking-tight">{name}</span>
            </MarqueeItem>
          ))}
        </MarqueeContent>
        <MarqueePause />
      </Marquee>
    );
  },
};
