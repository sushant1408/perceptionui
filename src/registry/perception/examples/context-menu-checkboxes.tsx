"use client";

import { useState } from "react";
import {
  ContextMenu,
  ContextMenuCheckboxItem,
  ContextMenuContent,
  ContextMenuGroup,
  ContextMenuLabel,
  ContextMenuTrigger,
} from "@/registry/perception/ui/context-menu";

export default function ContextMenuCheckboxes() {
  const [shown, setShown] = useState({ grid: true, rulers: false, guides: true });

  return (
    <ContextMenu>
      <ContextMenuTrigger className="flex h-36 w-full max-w-xs items-center justify-center rounded-xl border border-dashed text-sm text-muted-foreground">
        <span className="pointer-coarse:hidden">Right click here</span>
        <span className="hidden pointer-coarse:inline">Long press here</span>
      </ContextMenuTrigger>
      <ContextMenuContent className="min-w-48">
        <ContextMenuGroup>
          <ContextMenuLabel inset>Show</ContextMenuLabel>
          <ContextMenuCheckboxItem checked={shown.grid} onCheckedChange={(grid) => setShown({ ...shown, grid })}>
            Layout grid
          </ContextMenuCheckboxItem>
          <ContextMenuCheckboxItem checked={shown.rulers} onCheckedChange={(rulers) => setShown({ ...shown, rulers })}>
            Rulers
          </ContextMenuCheckboxItem>
          <ContextMenuCheckboxItem checked={shown.guides} onCheckedChange={(guides) => setShown({ ...shown, guides })}>
            Smart guides
          </ContextMenuCheckboxItem>
        </ContextMenuGroup>
      </ContextMenuContent>
    </ContextMenu>
  );
}
