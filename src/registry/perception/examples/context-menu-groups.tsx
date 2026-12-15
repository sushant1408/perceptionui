import {
  ContextMenu,
  ContextMenuContent,
  ContextMenuGroup,
  ContextMenuItem,
  ContextMenuLabel,
  ContextMenuSeparator,
  ContextMenuTrigger,
} from "@/registry/perception/ui/context-menu";

export default function ContextMenuGroups() {
  return (
    <ContextMenu>
      <ContextMenuTrigger className="flex h-36 w-full max-w-xs items-center justify-center rounded-xl border border-dashed text-sm text-muted-foreground">
        <span className="pointer-coarse:hidden">Right click here</span>
        <span className="hidden pointer-coarse:inline">Long press here</span>
      </ContextMenuTrigger>
      <ContextMenuContent className="min-w-52">
        <ContextMenuGroup>
          <ContextMenuLabel>Edit</ContextMenuLabel>
          <ContextMenuItem>Undo</ContextMenuItem>
          <ContextMenuItem>Redo</ContextMenuItem>
        </ContextMenuGroup>
        <ContextMenuSeparator />
        <ContextMenuGroup>
          <ContextMenuLabel>Arrange</ContextMenuLabel>
          <ContextMenuItem>Bring to front</ContextMenuItem>
          <ContextMenuItem>Send to back</ContextMenuItem>
        </ContextMenuGroup>
      </ContextMenuContent>
    </ContextMenu>
  );
}
