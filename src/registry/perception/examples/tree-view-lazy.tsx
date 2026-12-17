"use client";

import { Cloud, FileCode, Folder, FolderOpen } from "lucide-react";
import { useState } from "react";
import { Spinner } from "@/registry/perception/ui/spinner";
import { Tree, TreeItem } from "@/registry/perception/ui/tree-view";

const folder = ({ expanded }: { expanded: boolean }) => (expanded ? <FolderOpen /> : <Folder />);

export default function TreeViewLazy() {
  const [expanded, setExpanded] = useState<string[]>([]);
  const [files, setFiles] = useState<string[] | null>(null);

  const onExpandedChange = (next: string[]) => {
    setExpanded(next);
    // The timeout stands in for fetching the remote folder the first time it opens.
    if (next.includes("remote") && files === null) {
      setTimeout(() => setFiles(["deploy.yml", "release.ts", "rollback.ts"]), 800);
    }
  };

  return (
    <Tree aria-label="Repository" expanded={expanded} onExpandedChange={onExpandedChange} className="w-full max-w-xs">
      <TreeItem value="local" label="local" icon={folder}>
        <TreeItem value="local/index.ts" label="index.ts" icon={<FileCode />} />
      </TreeItem>
      <TreeItem
        value="remote"
        label="remote"
        icon={<Cloud />}
        branch
        empty={
          <span className="flex items-center gap-2 not-italic">
            <Spinner className="size-3.5" />
            Loading
          </span>
        }
      >
        {files?.map((name) => <TreeItem key={name} value={`remote/${name}`} label={name} icon={<FileCode />} />)}
      </TreeItem>
    </Tree>
  );
}
