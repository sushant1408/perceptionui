"use client";

import { Plus } from "lucide-react";
import { type ReactNode, useState } from "react";
import { toProps } from "@/lib/gradient/code";
import { type Idea, IDEAS } from "@/lib/gradient/ideas";
import { blankOf, encodeGradient, type Gradient, type GradientType, TYPES } from "@/lib/gradient/model";
import { GradientBackground } from "@/registry/perception/ui/gradient-background";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/registry/perception/ui/tabs";
import { TYPE_NAMES } from "./gradient-panel";
import { wheelRow } from "./wheel-row";

type Picking = { current: string; onPick: (gradient: Gradient) => void };

/** An empty gradient or a finished one to start from, a tab for each type. It follows the type being edited, and looking at another changes nothing until one is picked. */
export function GradientIdeas({ type, ...picking }: { type: GradientType } & Picking) {
  const [tab, setTab] = useState(type);
  const [edited, setEdited] = useState(type);
  if (type !== edited) {
    setEdited(type);
    setTab(type);
  }
  return (
    <section aria-labelledby="gradient-ideas" className="min-w-0 self-start pt-2">
      <Tabs value={tab} onValueChange={setTab} className="gap-3">
        <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2">
          <h2 id="gradient-ideas" className="text-[13px] font-medium">
            Start from
          </h2>
          <TabsList aria-labelledby="gradient-ideas">
            {TYPES.map((name) => (
              <TabsTrigger key={name} value={name} className="px-2.5 text-[13px]">
                {TYPE_NAMES[name]}
              </TabsTrigger>
            ))}
          </TabsList>
        </div>
        {TYPES.map((name) => (
          <TabsContent key={name} value={name} className="flex min-w-0 gap-3">
            {/* Outside the row, so it never scrolls away. */}
            <div className={tileSize}>
              <Tile name="Scratch" gradient={blankOf(name)} {...picking}>
                <span className="absolute inset-0 flex items-center justify-center rounded-[inherit] border border-dashed border-muted-foreground/40 transition-colors duration-150 ease-out group-hover/idea:border-muted-foreground">
                  <Plus aria-hidden className="size-4" />
                </span>
              </Tile>
            </div>
            <IdeaRow ideas={IDEAS[name]} {...picking} />
          </TabsContent>
        ))}
      </Tabs>
    </section>
  );
}

/** Brings the picked idea into the row's view when the row appears, without moving the page. */
function startRow(row: HTMLUListElement) {
  const picked = row.querySelector<HTMLElement>("[aria-pressed=true]")?.parentElement;
  if (picked) row.scrollLeft = picked.offsetLeft - (row.clientWidth - picked.offsetWidth) / 2;
  return wheelRow(row);
}

const tileSize = "w-26 shrink-0 sm:w-28";

/** One line of ideas that scrolls sideways, fading where there are more. */
function IdeaRow({ ideas, ...picking }: { ideas: Idea[] } & Picking) {
  return (
    // The padding leaves room for the picked idea's outline, which scrolling would otherwise cut off.
    <ul ref={startRow} className="relative -m-1 flex min-w-0 grow scroll-px-12 scroll-fade-x gap-3 overflow-x-auto overscroll-x-contain p-1 [scrollbar-width:none]">
      {ideas.map((idea) => (
        <li key={idea.name} className={tileSize}>
          <Tile {...idea} {...picking}>
            <GradientBackground {...toProps(idea.gradient)} />
          </Tile>
        </li>
      ))}
    </ul>
  );
}

function Tile({ name, gradient, current, onPick, children }: Idea & Picking & { children: ReactNode }) {
  return (
    <button
      type="button"
      aria-pressed={encodeGradient(gradient) === current}
      onClick={() => onPick(gradient)}
      className="group/idea flex w-full touch-manipulation flex-col gap-1.5 rounded-lg text-[13px] text-muted-foreground outline-none transition-colors duration-150 ease-out hover:text-foreground aria-pressed:text-foreground"
    >
      <span className="relative block aspect-[4/3] w-full overflow-hidden rounded-lg bg-background shadow-[0_0_0_1px_var(--border)] outline-2 outline-offset-2 outline-transparent transition-[outline-color,scale] duration-150 ease-out group-active/idea:scale-[0.97] group-aria-pressed/idea:outline-foreground group-focus-visible/idea:outline-ring">
        {children}
      </span>
      {name}
    </button>
  );
}
