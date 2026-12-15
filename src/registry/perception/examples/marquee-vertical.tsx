import { Bug, Gauge, Globe, KeyRound, Moon, Sparkles, Zap } from "lucide-react";
import { Marquee, MarqueeContent, MarqueeFade, MarqueeItem, MarqueePause } from "@/registry/perception/ui/marquee";

const updates = [
  { icon: Zap, title: "Faster cold starts", detail: "Pages open 40% sooner" },
  { icon: Moon, title: "Dark mode for email", detail: "Receipts follow your theme" },
  { icon: KeyRound, title: "Passkeys", detail: "Sign in without a password" },
  { icon: Globe, title: "Twelve new languages", detail: "Including Welsh and Tagalog" },
  { icon: Gauge, title: "Usage limits", detail: "Set a cap per project" },
  { icon: Bug, title: "Fewer flaky deploys", detail: "Retries on network errors" },
  { icon: Sparkles, title: "Smarter search", detail: "Finds typos and synonyms" },
];

export default function MarqueeVertical() {
  return (
    <Marquee aria-label="Recent updates" direction="up" speed={24} gap={8} className="h-80 w-full max-w-xs">
      <MarqueeFade />
      <MarqueeContent>
        {updates.map(({ icon: Icon, title, detail }) => (
          <MarqueeItem key={title} className="flex items-center gap-3 rounded-lg bg-card p-3 ring-1 ring-foreground/10">
            <span className="flex size-8 shrink-0 items-center justify-center rounded-md bg-muted text-muted-foreground">
              <Icon aria-hidden="true" className="size-4" />
            </span>
            <span className="flex min-w-0 flex-col">
              <span className="text-sm font-medium">{title}</span>
              <span className="text-xs text-muted-foreground">{detail}</span>
            </span>
          </MarqueeItem>
        ))}
      </MarqueeContent>
      <MarqueePause className="self-center" />
    </Marquee>
  );
}
