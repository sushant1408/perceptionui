"use client";

import { CaseSensitive, ChartArea, ImageIcon, LayoutGrid, Puzzle } from "lucide-react";
import { usePathname } from "next/navigation";
import { useEffect, useSyncExternalStore } from "react";
import { chartSlugs as chartSlugList, textSlugs as textSlugList } from "@/lib/families";
import { ToggleGroup, ToggleGroupItem } from "@/registry/perception/ui/toggle-group";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/registry/perception/ui/tooltip";

type SidebarTab = "all" | "components" | "text" | "charts";

// One choice shared by the desktop sidebar and the mobile drawer, which each render the tabs. It
// lives as long as the docs layout, so it holds across pages and starts over at All on reload.
let chosen: SidebarTab = "all";
const listeners = new Set<() => void>();

function choose(tab: SidebarTab) {
  chosen = tab;
  // The CSS in globals.css hides the other top-level sections while this is set.
  if (tab === "all") delete document.documentElement.dataset.sidebarTab;
  else document.documentElement.dataset.sidebarTab = tab;
  // A collapsed section would leave the sidebar showing only its title.
  for (const marker of document.querySelectorAll(`[data-sidebar-section="${tab}"]`)) {
    const folder = marker.closest("[data-closed]");
    if (folder) folder.querySelector<HTMLButtonElement>(":scope > button")?.click();
  }
  listeners.forEach((listener) => listener());
}

const subscribe = (listener: () => void) => {
  listeners.add(listener);
  return () => listeners.delete(listener);
};

const textSlugs = new Set(textSlugList);
const chartSlugs = new Set(chartSlugList);

/** The tab whose section holds this page. */
function tabFor(pathname: string): SidebarTab | null {
  const slug = pathname.match(/^\/docs\/components\/([^/]+)/)?.[1];
  if (!slug) return null;
  if (textSlugs.has(slug)) return "text";
  return chartSlugs.has(slug) ? "charts" : "components";
}

const tabs = [
  { value: "all", label: "All", icon: LayoutGrid },
  { value: "components", label: "Components", icon: Puzzle },
  { value: "text", label: "Text animations", icon: CaseSensitive },
  { value: "charts", label: "Charts", icon: ChartArea },
] as const;

/** Icon tabs above the docs sidebar that narrow it to one section. Each names itself in a tooltip. */
export function SidebarTabs() {
  const tab = useSyncExternalStore(
    subscribe,
    () => chosen,
    () => "all" as const,
  );
  const pathname = usePathname();

  // Reaching a page the chosen tab hides, by search or a link, brings the whole sidebar back.
  useEffect(() => {
    if (chosen !== "all" && tabFor(pathname) !== chosen) choose("all");
  }, [pathname]);

  return (
    <TooltipProvider>
      <ToggleGroup
        aria-label="Show in the sidebar"
        size="lg"
        spacing={1}
        value={[tab]}
        onValueChange={(value: string[]) => {
          // Choosing the current tab again keeps it, so one is always chosen.
          if (value[0]) choose(value[0] as SidebarTab);
        }}
        className="w-full rounded-xl border bg-fd-card p-1 [&>*]:flex-1"
      >
        {tabs.map(({ value, label, icon: Icon }) => (
          <Tooltip key={value}>
            <TooltipTrigger
              render={
                <ToggleGroupItem value={value} aria-label={label} className="data-pressed:bg-fd-accent data-pressed:text-fd-accent-foreground">
                  <Icon aria-hidden />
                </ToggleGroupItem>
              }
            />
            <TooltipContent side="bottom">{label}</TooltipContent>
          </Tooltip>
        ))}
        <Tooltip>
          {/* A disabled button gets no pointer events, so the wrapper carries the tooltip. */}
          <TooltipTrigger render={<span tabIndex={0} className="flex rounded-lg focus-visible:outline-2 focus-visible:outline-ring" />}>
            <ToggleGroupItem value="backgrounds" aria-label="Backgrounds" disabled className="w-full">
              <ImageIcon aria-hidden />
            </ToggleGroupItem>
          </TooltipTrigger>
          <TooltipContent side="bottom">Backgrounds, coming soon</TooltipContent>
        </Tooltip>
      </ToggleGroup>
    </TooltipProvider>
  );
}
