import { Copy, Link, Pencil, Share2 } from "lucide-react";
import { ContextMenu, ContextMenuContent, ContextMenuItem, ContextMenuTrigger } from "@/registry/perception/ui/context-menu";

export default function ContextMenuIcons() {
  return (
    <ContextMenu>
      <ContextMenuTrigger className="flex h-36 w-full max-w-xs items-center justify-center rounded-xl border border-dashed text-sm text-muted-foreground">
        <span className="pointer-coarse:hidden">Right click here</span>
        <span className="hidden pointer-coarse:inline">Long press here</span>
      </ContextMenuTrigger>
      <ContextMenuContent>
        <ContextMenuItem>
          <Pencil aria-hidden />
          Rename
        </ContextMenuItem>
        <ContextMenuItem>
          <Copy aria-hidden />
          Duplicate
        </ContextMenuItem>
        <ContextMenuItem>
          <Link aria-hidden />
          Copy link
        </ContextMenuItem>
        <ContextMenuItem>
          <Share2 aria-hidden />
          Share
        </ContextMenuItem>
      </ContextMenuContent>
    </ContextMenu>
  );
}
