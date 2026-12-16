"use client";

import { ArrowRight } from "lucide-react";
import Link from "next/link";
import { useEffect, useRef } from "react";
import { buttonVariants } from "@/registry/perception/ui/button";
import { AccentSwatches } from "./accent";
import { DepthGrid } from "./depth-grid";

export const CHAPTERS = [
  { id: "detail", n: "01", name: "Detail" },
  { id: "motion", n: "02", name: "Motion" },
  { id: "color", n: "03", name: "Color" },
  { id: "access", n: "04", name: "Access" },
  { id: "install", n: "05", name: "Install" },
  { id: "showcase", n: "06", name: "Showcase" },
  { id: "collection", n: "07", name: "Collection" },
] as const;

// Each line slides by its own amount as the hero leaves; with reduced motion they stay put.
const line = "block will-change-transform motion-reduce:translate-x-0";

export function Hero({ count }: { count: number }) {
  const ref = useRef<HTMLElement>(null);

  // As the hero leaves, its lines slide apart, one to one with the scroll.
  useEffect(() => {
    const el = ref.current;
    if (!el || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let frame = 0;
    const update = () => {
      frame = 0;
      const box = el.getBoundingClientRect();
      el.style.setProperty("--h", Math.min(1, Math.max(0, -box.top / Math.max(1, box.height))).toFixed(4));
    };
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, []);

  return (
    <section ref={ref} className="overflow-x-clip">
      <div className="relative isolate">
        <DepthGrid />
        <div className="mx-auto flex w-full max-w-6xl flex-col px-6 pt-10 pb-20 sm:pt-16">
        <span className="inline-flex items-center gap-2 self-start rounded-full bg-brand-tint px-3 py-1 text-sm font-medium text-brand">
          <span aria-hidden="true" className="size-1.5 rounded-full bg-primary" />
          {count} components, ready to copy
        </span>
        <h1 className="mt-8 text-[clamp(3.25rem,11vw,9.5rem)] leading-[0.9] font-semibold tracking-[-0.055em]">
          <span className={`${line} translate-x-[calc(var(--h,0)*-14vw)]`}>Components</span>
          <span className={`${line} translate-x-[calc(var(--h,0)*10vw)]`}>
            that <span className="text-brand">refuse</span>
          </span>
          <span className={`${line} translate-x-[calc(var(--h,0)*-6vw)]`}>to be boring.</span>
        </h1>
        <div className="mt-14 grid grid-cols-1 items-end gap-10 lg:grid-cols-2">
          <div className="flex flex-col gap-6">
            <p className="max-w-[48ch] text-lg leading-relaxed text-pretty text-muted-foreground">
              Copy-paste React components built on Base UI and Tailwind CSS. Seven chapters on what that means, each one
              something you can touch.
            </p>
            <div className="flex flex-wrap items-center gap-3">
              <Link href="/components" className={buttonVariants({ size: "lg" })}>
                Browse components
                <ArrowRight data-icon="inline-end" aria-hidden />
              </Link>
              <Link href="/docs/installation" className={buttonVariants({ size: "lg", variant: "outline" })}>
                Get started
              </Link>
            </div>
          </div>
          <div className="flex flex-col gap-2 lg:items-end">
            <span className="text-sm text-muted-foreground">Pick a color. The whole page follows.</span>
            <AccentSwatches />
          </div>
        </div>
        </div>
      </div>
      <nav aria-label="Chapters" className="border-t border-border">
        <ol className="mx-auto grid w-full max-w-6xl grid-cols-3 px-6 sm:grid-cols-4 lg:grid-cols-7">
          {CHAPTERS.map((chapter) => (
            <li key={chapter.id}>
              <a
                href={`#${chapter.id}`}
                className="group flex flex-col gap-1 rounded-sm py-5 pr-4 outline-1 -outline-offset-1 outline-transparent transition-[outline-color,box-shadow] duration-150 ease-out focus-visible:outline-ring focus-visible:ring-2 focus-visible:ring-ring/20"
              >
                <span className="font-mono text-xs text-muted-foreground tabular-nums">{chapter.n}</span>
                <span className="text-sm font-medium transition-colors duration-150 ease-out group-hover:text-brand">{chapter.name}</span>
              </a>
            </li>
          ))}
        </ol>
      </nav>
    </section>
  );
}
