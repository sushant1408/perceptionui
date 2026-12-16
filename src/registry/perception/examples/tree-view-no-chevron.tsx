"use client";

import { FileCode, FileText, Folder, FolderOpen } from "lucide-react";
import { Tree, TreeItem } from "@/registry/perception/ui/tree-view";

const folder = ({ expanded }: { expanded: boolean }) => (expanded ? <FolderOpen /> : <Folder />);

export default function TreeViewNoChevron() {
  return (
    <Tree aria-label="Files" defaultExpanded={["app"]} expandIcon={null} className="w-full max-w-xs">
      <TreeItem value="app" label="app" icon={folder}>
        <TreeItem value="app/page.tsx" label="page.tsx" icon={<FileCode />} />
        <TreeItem value="app/layout.tsx" label="layout.tsx" icon={<FileCode />} />
      </TreeItem>
      <TreeItem value="lib" label="lib" icon={folder}>
        <TreeItem value="lib/utils.ts" label="utils.ts" icon={<FileCode />} />
      </TreeItem>
      <TreeItem value="README.md" label="README.md" icon={<FileText />} />
    </Tree>
  );
}
