"use client";

import { FileCode, FileLock, Folder, FolderOpen } from "lucide-react";
import { Tree, TreeItem } from "@/registry/perception/ui/tree-view";

const folder = ({ expanded }: { expanded: boolean }) => (expanded ? <FolderOpen /> : <Folder />);

export default function TreeViewDisabled() {
  return (
    <Tree aria-label="Files" selectionMode="single" defaultExpanded={["app"]} className="w-full max-w-xs">
      <TreeItem value="app" label="app" icon={folder}>
        <TreeItem value="app/page.tsx" label="page.tsx" icon={<FileCode />} />
        <TreeItem value="app/.env" label=".env" icon={<FileLock />} disabled />
        <TreeItem value="app/layout.tsx" label="layout.tsx" icon={<FileCode />} />
      </TreeItem>
      <TreeItem value="node_modules" label="node_modules" icon={folder} disabled>
        <TreeItem value="node_modules/react" label="react" icon={folder} />
      </TreeItem>
    </Tree>
  );
}
