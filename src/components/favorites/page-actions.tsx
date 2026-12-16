"use client";

import { Share2 } from "lucide-react";
import { SITE } from "@/lib/share";
import { ButtonGroup } from "@/registry/perception/ui/button-group";
import { CopyButton } from "@/registry/perception/ui/copy-button";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/registry/perception/ui/tooltip";
import { FavoriteButton } from "./favorite-button";

/** Heart and Share for a component page: save it to favorites, or copy its link. */
export function PageActions({ slug, title }: { slug: string; title: string }) {
  return (
    <ButtonGroup aria-label="Page actions" className="shrink-0">
      <FavoriteButton slug={slug} title={title} />
      <Tooltip>
        <TooltipTrigger
          render={
            <CopyButton
              value={`${SITE.url}/docs/components/${slug}`}
              variant="outline"
              size="icon"
              aria-label="Copy link"
              icon={<Share2 strokeWidth={1.75} />}
            />
          }
        />
        <TooltipContent>Copy link</TooltipContent>
      </Tooltip>
    </ButtonGroup>
  );
}
