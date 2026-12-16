"use client";

import { ChartLine, FileCode, Folder, FolderOpen, LayoutGrid, Pause, Play, Settings, Sparkles } from "lucide-react";
import Link from "next/link";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { Button } from "@/registry/perception/ui/button";
import { Carousel, CarouselContent, CarouselDots, CarouselItem, CarouselNext, CarouselPrevious } from "@/registry/perception/ui/carousel";
import { Marquee, MarqueeContent, MarqueeFade, MarqueeItem } from "@/registry/perception/ui/marquee";
import { Skeleton, SkeletonGroup } from "@/registry/perception/ui/skeleton";
import { Spinner } from "@/registry/perception/ui/spinner";
import { Tabs, TabsLabel, TabsList, TabsTrigger } from "@/registry/perception/ui/tabs";
import { Tree, TreeItem } from "@/registry/perception/ui/tree-view";

/**
 * One live component with its name and docs link. An ambient tile (one that would move on its own)
 * holds still until a mouse points at it or its Play toggle is pressed; the globals.css rule for
 * `[data-paused]` freezes every animation inside, so it holds its pose rather than resetting.
 */
export function ShowcaseTile({
  name,
  href,
  caption,
  ambient = false,
  children,
}: {
  name: string;
  href: string;
  caption: string;
  ambient?: boolean;
  children: ReactNode;
}) {
  const tile = useRef<HTMLElement>(null);
  const [hovered, setHovered] = useState(false);
  const [pinned, setPinned] = useState(false);

  useEffect(() => {
    const el = tile.current;
    if (!el || !ambient) return;
    const enter = (event: Event) => {
      if ((event as PointerEvent).pointerType !== "touch") setHovered(true);
    };
    const leave = () => setHovered(false);
    el.addEventListener("pointerenter", enter);
    el.addEventListener("pointerleave", leave);
    return () => {
      el.removeEventListener("pointerenter", enter);
      el.removeEventListener("pointerleave", leave);
    };
  }, [ambient]);

  const paused = ambient && !hovered && !pinned;

  return (
    <figure
      ref={tile}
      data-slot="showcase-tile"
      data-paused={paused ? "" : undefined}
      className="relative flex flex-col overflow-hidden rounded-xl border border-border bg-card"
    >
      <div className="flex min-h-64 flex-1 items-center justify-center p-6">{children}</div>
      {ambient ? (
        <Button
          variant="ghost"
          size="icon-sm"
          aria-label={`Play ${name}`}
          aria-pressed={pinned}
          onClick={() => setPinned((on) => !on)}
          className="absolute top-2 right-2 text-muted-foreground"
        >
          {pinned ? <Pause aria-hidden /> : <Play aria-hidden />}
        </Button>
      ) : null}
      <figcaption className="flex items-baseline justify-between gap-3 border-t border-border px-4 py-3">
        <Link
          href={href}
          className="rounded-sm font-medium outline-1 outline-offset-2 outline-transparent transition-[color,outline-color] duration-150 ease-out hover:text-brand focus-visible:outline-ring"
        >
          {name}
        </Link>
        <span className="truncate text-sm text-muted-foreground">{caption}</span>
      </figcaption>
    </figure>
  );
}

const tabs = [
  { value: "overview", label: "Overview", icon: LayoutGrid },
  { value: "analytics", label: "Analytics", icon: ChartLine },
  { value: "insights", label: "Insights", icon: Sparkles },
  { value: "settings", label: "Settings", icon: Settings },
];

const folders = [
  { name: "app", files: ["layout.tsx", "page.tsx"] },
  { name: "components", files: ["button.tsx", "dialog.tsx"] },
];

const loops = ["Every detail matters", "Motion with purpose", "Accessible by default", "Copy it, own it"];

const spinners = ["ring", "arc", "ticks", "dots", "bars", "pulse", "grid", "loader"] as const;

/** Six components at their liveliest: three you play, three that wait for you. */
export function Showcase() {
  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
      <ShowcaseTile name="Tabs" href="/docs/components/tabs" caption="Labels only where you are.">
        <Tabs defaultValue="overview">
          <TabsList labels="active">
            {tabs.map((tab) => (
              <TabsTrigger key={tab.value} value={tab.value}>
                <tab.icon aria-hidden />
                <TabsLabel>{tab.label}</TabsLabel>
              </TabsTrigger>
            ))}
          </TabsList>
        </Tabs>
      </ShowcaseTile>

      <ShowcaseTile name="Carousel" href="/docs/components/carousel" caption="Drag, swipe or click.">
        <Carousel aria-label="Numbers" className="w-36">
          <CarouselContent>
            {Array.from({ length: 5 }, (_, index) => (
              <CarouselItem key={index}>
                <div className="flex aspect-square items-center justify-center rounded-lg border border-border bg-background text-4xl font-semibold tabular-nums">
                  {index + 1}
                </div>
              </CarouselItem>
            ))}
          </CarouselContent>
          <CarouselPrevious />
          <CarouselNext />
          <CarouselDots className="mt-3" />
        </Carousel>
      </ShowcaseTile>

      <ShowcaseTile name="Tree View" href="/docs/components/tree-view" caption="Folders that glide open.">
        <Tree aria-label="Files" defaultExpanded={["app"]} className="w-full max-w-56">
          {folders.map((folder) => (
            <TreeItem
              key={folder.name}
              value={folder.name}
              label={folder.name}
              branch
              icon={({ expanded }) => (expanded ? <FolderOpen /> : <Folder />)}
            >
              {folder.files.map((file) => (
                <TreeItem key={file} value={`${folder.name}/${file}`} label={file} icon={<FileCode />} />
              ))}
            </TreeItem>
          ))}
          <TreeItem value="package.json" label="package.json" icon={<FileCode />} />
        </Tree>
      </ShowcaseTile>

      <ShowcaseTile name="Marquee" href="/docs/components/marquee" caption="A loop with no seam." ambient>
        <Marquee aria-label="What we care about" pauseOnHover={false} gap={20} className="w-full">
          <MarqueeFade />
          <MarqueeContent>
            {loops.map((phrase) => (
              <MarqueeItem key={phrase} className="text-lg font-semibold tracking-tight whitespace-nowrap">
                {phrase}
                <span aria-hidden className="ml-5 text-brand">
                  /
                </span>
              </MarqueeItem>
            ))}
          </MarqueeContent>
        </Marquee>
      </ShowcaseTile>

      <ShowcaseTile name="Spinner" href="/docs/components/spinner" caption="Thirteen ways to wait." ambient>
        <div role="img" aria-label="Eight spinner styles" className="grid grid-cols-4 gap-6 text-muted-foreground">
          {spinners.map((variant) => (
            <Spinner key={variant} variant={variant} aria-hidden className="size-6" />
          ))}
        </div>
      </ShowcaseTile>

      <ShowcaseTile name="Skeleton" href="/docs/components/skeleton" caption="A wave in reading order." ambient>
        <SkeletonGroup variant="wave" className="flex w-full max-w-56 flex-col gap-4">
          {Array.from({ length: 3 }, (_, row) => (
            <div key={row} className="flex items-center gap-3">
              <Skeleton className="size-9 rounded-full" />
              <div className="flex flex-1 flex-col gap-2">
                <Skeleton className="h-3.5 w-3/4" />
                <Skeleton className="h-3 w-1/2" />
              </div>
            </div>
          ))}
        </SkeletonGroup>
      </ShowcaseTile>
    </div>
  );
}
