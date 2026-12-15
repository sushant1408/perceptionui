import { Asterisk } from "lucide-react";
import { Marquee, MarqueeContent, MarqueeFade, MarqueeItem, MarqueePause } from "@/registry/perception/ui/marquee";

const phrases = ["Every detail matters", "Motion with purpose", "Accessible by default", "Built on Base UI", "Dark and light", "Copy it, own it"];

export default function MarqueeText() {
  return (
    <Marquee aria-label="What we care about" speed={56} gap={24} className="w-full max-w-2xl">
      <MarqueeFade size={64} />
      <MarqueeContent>
        {phrases.map((phrase) => (
          <MarqueeItem key={phrase} className="flex items-center gap-6 text-2xl font-semibold tracking-tight">
            {phrase}
            <Asterisk aria-hidden="true" className="size-5 text-primary" />
          </MarqueeItem>
        ))}
      </MarqueeContent>
      <MarqueePause />
    </Marquee>
  );
}
