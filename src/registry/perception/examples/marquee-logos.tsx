import { Anchor, Bird, Gem, Leaf, Orbit, Star, Sun, Wind } from "lucide-react";
import { Marquee, MarqueeContent, MarqueeFade, MarqueeItem, MarqueePause } from "@/registry/perception/ui/marquee";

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

export default function MarqueeLogos() {
  return (
    <Marquee aria-label="Customer logos" className="w-full max-w-xl">
      <MarqueeFade />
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
}
