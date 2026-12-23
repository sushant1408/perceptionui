"use client";

import { ArrowRight } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import auroraBackground from "@/components/og/shots/aurora-background.png";
import auroraText from "@/components/og/shots/aurora-text.png";
import avatar from "@/components/og/shots/avatar.png";
import calendar from "@/components/og/shots/calendar.png";
import card from "@/components/og/shots/card.png";
import carousel from "@/components/og/shots/carousel.png";
import chartArea from "@/components/og/shots/chart-area.png";
import chartBar from "@/components/og/shots/chart-bar.png";
import chartLine from "@/components/og/shots/chart-line.png";
import chartPie from "@/components/og/shots/chart-pie.png";
import chartRadar from "@/components/og/shots/chart-radar.png";
import chartRadial from "@/components/og/shots/chart-radial.png";
import colorPicker from "@/components/og/shots/color-picker.png";
import command from "@/components/og/shots/command.png";
import contoursBackground from "@/components/og/shots/contours-background.png";
import cubesBackground from "@/components/og/shots/cubes-background.png";
import datePicker from "@/components/og/shots/date-picker.png";
import dialog from "@/components/og/shots/dialog.png";
import dropdownMenu from "@/components/og/shots/dropdown-menu.png";
import flapSwap from "@/components/og/shots/flap-swap.png";
import glitchText from "@/components/og/shots/glitch-text.png";
import halftoneBackground from "@/components/og/shots/halftone-background.png";
import halftoneText from "@/components/og/shots/halftone-text.png";
import inkOrb from "@/components/og/shots/ink-orb.png";
import markText from "@/components/og/shots/mark-text.png";
import odometer from "@/components/og/shots/odometer.png";
import orbitsBackground from "@/components/og/shots/orbits-background.png";
import pearlOrb from "@/components/og/shots/pearl-orb.png";
import quillOrb from "@/components/og/shots/quill-orb.png";
import riseText from "@/components/og/shots/rise-text.png";
import scrambleText from "@/components/og/shots/scramble-text.png";
import select from "@/components/og/shots/select.png";
import sidebar from "@/components/og/shots/sidebar.png";
import silkBackground from "@/components/og/shots/silk-background.png";
import sliceOrb from "@/components/og/shots/slice-orb.png";
import slider from "@/components/og/shots/slider.png";
import sphereBackground from "@/components/og/shots/sphere-background.png";
import spoolOrb from "@/components/og/shots/spool-orb.png";
import stackText from "@/components/og/shots/stack-text.png";
import starfieldBackground from "@/components/og/shots/starfield-background.png";
import table from "@/components/og/shots/table.png";
import toast from "@/components/og/shots/toast.png";
import treeView from "@/components/og/shots/tree-view.png";
import wavesBackground from "@/components/og/shots/waves-background.png";
import weaveBackground from "@/components/og/shots/weave-background.png";
import type { Collection } from "@/lib/collections";
import { cn } from "@/registry/perception/lib/utils";

type Shot = { src: string; width: number; height: number };

/** The share images' screenshots, by gallery. A new collection needs its own here. */
const WALLS: Record<string, Shot[]> = {
  "/components": [calendar, dialog, colorPicker, command, sidebar, datePicker, card, dropdownMenu, treeView, slider, carousel, select, toast, avatar, table],
  "/text-animations": [riseText, markText, glitchText, auroraText, flapSwap, odometer, stackText, halftoneText, scrambleText],
  "/charts": [chartArea, chartBar, chartPie, chartLine, chartRadar, chartRadial],
  "/backgrounds": [silkBackground, halftoneBackground, sphereBackground, contoursBackground, wavesBackground, starfieldBackground, weaveBackground, auroraBackground, orbitsBackground, cubesBackground],
  "/orbs": [pearlOrb, inkOrb, spoolOrb, quillOrb, sliceOrb],
};

/** Rows of two that swap which side is wide, in fifths. An odd last tile takes the row, so any number fills the grid. */
export function spans(count: number): (2 | 3 | 5)[] {
  return Array.from({ length: count }, (_, i) => (i === count - 1 && i % 2 === 0 ? 5 : i % 4 === 0 || i % 4 === 3 ? 3 : 2));
}

const layout = {
  2: { tile: "lg:col-span-2", columns: 3 },
  3: { tile: "lg:col-span-3", columns: 5 },
  5: { tile: "lg:col-span-5", columns: 7 },
};

/** Screenshots from `start` on, going round again until they stand four times as tall as they're wide, which covers a tile. `corner` ones are cropped to 4:3. */
export function column(shots: Shot[], start: number, corner = false): Shot[] {
  const picked: Shot[] = [];
  for (let i = start, tall = 0; tall < 4; i++) {
    const shot = shots[i % shots.length];
    picked.push(shot);
    tall += corner ? 3 / 4 : shot.height / shot.width;
  }
  return picked;
}

function Column({ shots, corner }: { shots: Shot[]; corner: boolean }) {
  return shots.map((shot, i) => (
    <div key={i} className={cn("mb-3 overflow-hidden rounded-lg bg-[#171815] shadow-[0_0_0_1px_oklch(1_0_0/0.09)]", corner && "aspect-[4/3]")}>
      <Image src={shot} alt="" width={corner ? 480 : 240} className={cn("h-auto w-full", corner && "origin-top-left scale-[2.6] brightness-150")} />
    </div>
  ));
}

/** One tile per collection: a tilted wall of its real components, always dark like their screenshots. */
export function CollectionWall({ collections }: { collections: Collection[] }) {
  const sizes = spans(collections.length);
  return (
    <ul data-slot="collection-wall" className="grid grid-cols-1 gap-4 lg:grid-cols-5">
      {collections.map(({ title, href, line }, i) => {
        const { tile, columns } = layout[sizes[i]];
        // The middle of every background's screenshot is the same headline, so its corner stands for it.
        const corner = href === "/backgrounds";
        return (
          <li key={href} data-collection={href} className={cn("group/card dark relative isolate h-64 min-w-0 overflow-hidden rounded-[20px] bg-[#0e0f0c] text-white lg:h-80", tile)}>
            <div aria-hidden className="pointer-events-none absolute -inset-x-8 -inset-y-24 -z-20 flex scale-[1.12] -rotate-12 gap-3 select-none">
              {Array.from({ length: columns }, (_, c) => {
                const shots = column(WALLS[href], c * 2, corner);
                return (
                  // Two copies, so moving up by half lands on the same picture. The delay staggers where each column rests.
                  <div
                    key={c}
                    style={{ animationDelay: `${c * -7}s` }}
                    className={cn(
                      "flex h-max min-w-0 flex-1 animate-[wall-drift_60s_linear_infinite] flex-col [animation-play-state:paused] group-hover/card:[animation-play-state:running] group-has-[:focus-visible]/card:[animation-play-state:running] even:[animation-direction:reverse] motion-reduce:animate-none",
                      c > 2 && "max-sm:hidden",
                    )}
                  >
                    <Column shots={shots} corner={corner} />
                    <Column shots={shots} corner={corner} />
                  </div>
                );
              })}
            </div>
            <div className="pointer-events-none absolute inset-0 -z-10 bg-[linear-gradient(to_top,#0e0f0c_6%,rgb(14_15_12/0.86)_26%,rgb(14_15_12/0.34)_52%,transparent_78%)]" />
            <div className="pointer-events-none absolute inset-0 rounded-[inherit] shadow-[inset_0_0_0_1px_oklch(1_0_0/0.1)] transition-shadow duration-150 ease-out group-hover/card:shadow-[inset_0_0_0_1px_oklch(1_0_0/0.2)]" />
            <div className="flex h-full flex-col justify-end gap-0.5 ps-6 pe-14 pb-5">
              <h3 className="text-2xl font-medium tracking-[-0.03em]">
                {/* The link covers the whole tile; its name is the title. */}
                <Link
                  href={href}
                  className="outline-none after:absolute after:inset-0 after:rounded-[20px] after:outline-1 after:-outline-offset-1 after:outline-transparent after:transition-[outline-color,box-shadow] after:duration-150 focus-visible:after:outline-ring focus-visible:after:ring-2 focus-visible:after:ring-ring/20"
                >
                  {title}
                </Link>
              </h3>
              <p className="text-sm text-pretty text-white/70">{line}</p>
            </div>
            <ArrowRight
              aria-hidden
              className="pointer-events-none absolute end-5 bottom-6 size-4 text-white/80 opacity-0 transition-[opacity,translate] duration-150 ease-out group-hover/card:translate-x-0.5 group-hover/card:opacity-100 group-has-[:focus-visible]/card:opacity-100 motion-reduce:transition-none"
            />
          </li>
        );
      })}
    </ul>
  );
}
