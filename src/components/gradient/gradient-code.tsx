"use client";

import { Download } from "lucide-react";
import Link from "next/link";
import { useDeferredValue, useState } from "react";
import { InstallCommand } from "@/components/docs/install-command";
import { useThemeHex } from "@/components/docs/customize/theme-hex";
import { toCss, toReact } from "@/lib/gradient/code";
import { type Gradient, THEME_BACKGROUND } from "@/lib/gradient/model";
import { Button } from "@/registry/perception/ui/button";
import { CodeBlock } from "@/registry/perception/ui/code-block";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/registry/perception/ui/tabs";

/** The gradient to take away: a component, plain CSS, or an image. */
export function GradientCode({ gradient }: { gradient: Gradient }) {
  // The code can trail a drag by a frame or two; the canvas can't.
  const settled = useDeferredValue(gradient);
  const themeHex = useThemeHex(THEME_BACKGROUND) ?? "#0e0f0c";
  const [state, setState] = useState<"ready" | "drawing" | "failed">("ready");

  const download = async () => {
    setState("drawing");
    try {
      const { downloadPng } = await import("./download-png");
      await downloadPng(gradient, gradient.backgroundColor === THEME_BACKGROUND ? themeHex : gradient.backgroundColor);
      setState("ready");
    } catch {
      setState("failed");
    }
  };

  return (
    <section aria-labelledby="gradient-code" className="flex flex-col gap-6">
      <div className="flex flex-col gap-2">
        <h2 id="gradient-code" className="text-2xl font-semibold tracking-[-0.03em]">
          Use it
        </h2>
        <p className="max-w-[65ch] text-pretty text-muted-foreground">Take it as a React component, as plain CSS for any site, or as an image.</p>
      </div>
      <Tabs defaultValue="react" className="gap-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <TabsList>
            <TabsTrigger value="react" className="px-3">
              React
            </TabsTrigger>
            <TabsTrigger value="css" className="px-3">
              CSS
            </TabsTrigger>
          </TabsList>
          <div className="flex items-center gap-3">
            <p role="status" className="text-[13px] text-muted-foreground">
              {state === "failed" && "The image couldn't be made. Try again."}
            </p>
            <Button variant="outline" disabled={state === "drawing"} focusableWhenDisabled onClick={download}>
              <Download aria-hidden data-icon="inline-start" />
              Download PNG
            </Button>
          </div>
        </div>
        <TabsContent value="react" className="flex flex-col gap-4 [&>figure]:my-0">
          <InstallCommand command="npx shadcn@latest add https://perceptionui.dev/r/gradient-background.json" />
          <CodeBlock code={toReact(settled)} lang="tsx" />
          <p className="text-sm text-pretty text-muted-foreground">
            Put it first inside a parent with <code className="font-mono text-[0.92em]">relative</code>, and give what follows{" "}
            <code className="font-mono text-[0.92em]">relative</code> too. Every prop is in the{" "}
            <Link href="/docs/components/gradient-background" className="rounded-sm text-foreground underline decoration-foreground/30 underline-offset-4 hover:decoration-foreground focus-visible:outline-2 focus-visible:outline-ring">
              Gradient Background docs
            </Link>
            .
          </p>
        </TabsContent>
        <TabsContent value="css">
          <CodeBlock code={toCss(settled, themeHex)} lang="css" />
        </TabsContent>
      </Tabs>
    </section>
  );
}
