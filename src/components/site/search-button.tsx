"use client";

import { useSearchContext } from "fumadocs-ui/contexts/search";
import { Search } from "lucide-react";
import { DialogTrigger } from "@/registry/perception/ui/dialog";
import { Kbd, KbdGroup } from "@/registry/perception/ui/kbd";

/** Opens the site search from the header, which grows out of this button. On phones it's the icon alone. */
export function SearchButton() {
  const { dialogHandle, hotKey } = useSearchContext();
  return (
    <DialogTrigger
      handle={dialogHandle}
      data-slot="site-search-button"
      aria-label="Search"
      className="inline-flex h-10 touch-manipulation items-center gap-2 rounded-md px-3 text-sm font-medium text-muted-foreground outline-1 -outline-offset-1 outline-transparent transition-[color,background-color,outline-color,box-shadow] duration-150 ease-out hover:bg-accent hover:text-foreground focus-visible:outline-ring focus-visible:ring-2 focus-visible:ring-ring/20 max-sm:size-11 max-sm:justify-center max-sm:px-0"
    >
      <Search aria-hidden strokeWidth={1.75} className="size-4" />
      <span className="max-sm:hidden">Search</span>
      <KbdGroup aria-hidden className="max-sm:hidden">
        {hotKey.map((key, index) => (
          <Kbd key={index}>{key.display}</Kbd>
        ))}
      </KbdGroup>
    </DialogTrigger>
  );
}
