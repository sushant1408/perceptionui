import {
  ContextMenu,
  ContextMenuContent,
  ContextMenuItem,
  ContextMenuShortcut,
  ContextMenuTrigger,
} from "@/registry/perception/ui/context-menu";
import { Kbd, KbdGroup } from "@/registry/perception/ui/kbd";

const items = [
  ["Copy", "Cmd", "C"],
  ["Cut", "Cmd", "X"],
  ["Paste", "Cmd", "V"],
  ["Select all", "Cmd", "A"],
];

export default function ContextMenuShortcuts() {
  return (
    <ContextMenu>
      <ContextMenuTrigger className="flex h-36 w-full max-w-xs items-center justify-center rounded-xl border border-dashed text-sm text-muted-foreground">
        <span className="pointer-coarse:hidden">Right click here</span>
        <span className="hidden pointer-coarse:inline">Long press here</span>
      </ContextMenuTrigger>
      <ContextMenuContent className="min-w-52">
        {items.map(([label, modifier, key]) => (
          <ContextMenuItem key={label}>
            {label}
            <ContextMenuShortcut>
              <KbdGroup>
                <Kbd>{modifier}</Kbd>
                <Kbd>{key}</Kbd>
              </KbdGroup>
            </ContextMenuShortcut>
          </ContextMenuItem>
        ))}
      </ContextMenuContent>
    </ContextMenu>
  );
}
