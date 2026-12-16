"use client";

import { Heart } from "lucide-react";
import { type CSSProperties, useState } from "react";
import { toggleFavorite, useFavorites } from "@/lib/favorites";
import { cn } from "@/registry/perception/lib/utils";
import { Button } from "@/registry/perception/ui/button";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/registry/perception/ui/tooltip";

/**
 * Saves a component to this browser's favorites, or removes it. Before the page hydrates the head
 * script decides how it looks through --saved; after, React sets --saved inline, which wins.
 */
export function FavoriteButton({
  slug,
  title,
  variant = "outline",
  size = "icon",
  className,
}: {
  slug: string;
  title: string;
  variant?: "outline" | "ghost";
  size?: "icon" | "icon-xs";
  className?: string;
}) {
  const favorites = useFavorites();
  const saved = favorites?.includes(slug) ?? false;
  // The pop plays only after a click that saves, never on load.
  const [popped, setPopped] = useState(false);
  // The name stays put and aria-pressed carries the state; the tooltip says what a click does.
  const hint = saved ? "Remove from favorites" : "Add to favorites";
  return (
    <Tooltip>
      <TooltipTrigger
        render={
          <Button
            variant={variant}
            size={size}
            aria-label={`Favorite ${title}`}
            aria-pressed={saved}
            data-favorite-slug={slug}
            data-pop={popped && saved ? "" : undefined}
            style={favorites === null ? undefined : ({ "--saved": saved ? 1 : 0 } as CSSProperties)}
            className={cn("group/favorite", className)}
            onClick={() => setPopped(toggleFavorite(slug))}
          />
        }
      >
        <span aria-hidden className="inline-grid place-items-center">
          <Heart strokeWidth={1.75} className="col-start-1 row-start-1" />
          <Heart
            strokeWidth={1.75}
            className="col-start-1 row-start-1 fill-current text-primary opacity-(--saved,0) transition-opacity duration-150 ease-out group-data-pop/favorite:animate-[heart-pop_320ms_cubic-bezier(0.34,1.56,0.64,1)] motion-reduce:animate-none"
          />
        </span>
      </TooltipTrigger>
      <TooltipContent>{hint}</TooltipContent>
    </Tooltip>
  );
}
