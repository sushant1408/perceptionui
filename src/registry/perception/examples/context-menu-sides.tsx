import { ContextMenu, ContextMenuContent, ContextMenuItem, ContextMenuTrigger } from "@/registry/perception/ui/context-menu";

const sides = ["top", "right", "bottom", "left"] as const;

export default function ContextMenuSides() {
  return (
    <div className="grid w-full max-w-md grid-cols-2 gap-3">
      {sides.map((side) => (
        <ContextMenu key={side}>
          <ContextMenuTrigger className="flex h-24 items-center justify-center rounded-xl border border-dashed text-sm text-muted-foreground capitalize">
            {side}
          </ContextMenuTrigger>
          <ContextMenuContent side={side}>
            <ContextMenuItem>Opens on the {side}</ContextMenuItem>
            <ContextMenuItem>Of the pointer</ContextMenuItem>
          </ContextMenuContent>
        </ContextMenu>
      ))}
    </div>
  );
}
