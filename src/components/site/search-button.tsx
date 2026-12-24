"use client";

import { useSearchContext } from "fumadocs-ui/contexts/search";
import { Search } from "lucide-react";
import { DialogTrigger } from "@/registry/perception/ui/dialog";

/** Opens the site search from the header, which grows out of this button. */
export function SearchButton() {
  const { dialogHandle } = useSearchContext();
  return (
    <DialogTrigger
      handle={dialogHandle}
      data-slot="site-search-button"
      aria-label="Search"
      className="inline-flex size-10 touch-manipulation items-center justify-center rounded-full text-muted-foreground outline-1 -outline-offset-1 outline-transparent transition-[color,background-color,outline-color,box-shadow] duration-150 ease-out hover:bg-accent hover:text-foreground focus-visible:outline-ring focus-visible:ring-2 focus-visible:ring-ring/20"
    >
      <Search aria-hidden strokeWidth={1.75} className="size-4" />
    </DialogTrigger>
  );
}
