"use client";

import Image from "next/image";
import { WALLS } from "@/components/home/wall-shots";
import { cn } from "@/registry/perception/lib/utils";

/** Which of a collection's wall screenshots the menu shows, by their place in WALLS. */
export const PICKS: Record<string, number[]> = {
  "/components": [0, 2, 3, 1, 10, 8],
  "/text-animations": [0, 2, 3, 4, 6, 7],
  "/charts": [0, 1, 2, 3, 4, 5],
  "/backgrounds": [0, 1, 2, 3, 8, 6],
  // Five orbs would leave a hole in the corner, so the first comes round again.
  "/orbs": [0, 1, 2, 3, 4, 0],
};

/** A collection's real components on a tilted wall, in the page's theme. */
export function MenuWall({ collection }: { collection: string }) {
  // The middle of every background's screenshot is the same headline, so its corner stands for it.
  const corner = collection === "/backgrounds";
  const image = cn("size-full", collection === "/orbs" ? "object-contain" : "object-cover", corner && "origin-top-left scale-[1.8]");
  return (
    <div className="absolute -inset-y-24 -right-24 left-0 grid -rotate-12 grid-cols-2 content-center gap-4">
      {PICKS[collection].map((pick, i) => {
        const { dark, light } = WALLS[collection][pick];
        return (
          <div key={i} className="aspect-[4/3] overflow-hidden rounded-xl bg-card shadow-[0_0_0_1px_var(--border)] even:translate-y-16">
            {/* CSS picks the theme's, and the hidden one is never downloaded. */}
            <Image src={dark} alt="" width={480} className={cn(image, "not-dark:hidden", corner && "brightness-150")} />
            <Image src={light} alt="" width={480} className={cn(image, "dark:hidden", corner && "contrast-125")} />
          </div>
        );
      })}
    </div>
  );
}
