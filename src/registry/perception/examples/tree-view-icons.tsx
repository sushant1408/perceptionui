import { Minus, Plus } from "lucide-react";
import { Tree, TreeItem } from "@/registry/perception/ui/tree-view";

export default function TreeViewIcons() {
  return (
    <Tree
      aria-label="Topics"
      defaultExpanded={["guides"]}
      expandIcon={<Plus />}
      collapseIcon={<Minus />}
      className="w-full max-w-xs"
    >
      <TreeItem value="guides" label="Guides">
        <TreeItem value="guides/install" label="Installation" />
        <TreeItem value="guides/theming" label="Theming" />
        <TreeItem value="guides/dark-mode" label="Dark mode" />
      </TreeItem>
      <TreeItem value="components" label="Components">
        <TreeItem value="components/button" label="Button" />
        <TreeItem value="components/dialog" label="Dialog" />
      </TreeItem>
      <TreeItem value="changelog" label="Changelog" />
    </Tree>
  );
}
