"use client";

import { File, FileCode, FileImage, FileText, Folder, FolderOpen } from "lucide-react";
import { Tree, TreeItem } from "@/registry/perception/ui/tree-view";

type Node = { name: string; children?: Node[] };

const files: Node[] = [
  {
    name: "src",
    children: [
      {
        name: "app",
        children: [
          { name: "(marketing)", children: [{ name: "page.tsx" }, { name: "pricing-and-plans-for-teams-of-every-size.tsx" }] },
          {
            name: "dashboard",
            children: [
              { name: "settings", children: [{ name: "billing", children: [{ name: "invoices.tsx" }, { name: "page.tsx" }] }, { name: "page.tsx" }] },
              { name: "layout.tsx" },
              { name: "page.tsx" },
            ],
          },
          { name: "layout.tsx" },
          { name: "globals.css" },
        ],
      },
      { name: "components", children: [{ name: "ui", children: [{ name: "button.tsx" }, { name: "dialog.tsx" }] }, { name: "empty", children: [] }] },
      { name: "lib", children: [{ name: "utils.ts" }] },
    ],
  },
  { name: "public", children: [{ name: "logo.svg" }, { name: "hero.png" }] },
  { name: "package.json" },
  { name: "README.md" },
];

function fileIcon(name: string) {
  if (/\.(png|svg|jpg)$/.test(name)) return <FileImage />;
  if (/\.(md|txt)$/.test(name)) return <FileText />;
  if (/\.(tsx?|css|json)$/.test(name)) return <FileCode />;
  return <File />;
}

function render(nodes: Node[], parent = ""): React.ReactNode {
  return nodes.map((node) => {
    const value = parent ? `${parent}/${node.name}` : node.name;
    if (!node.children) return <TreeItem key={value} value={value} label={node.name} icon={fileIcon(node.name)} />;
    return (
      <TreeItem
        key={value}
        value={value}
        label={node.name}
        branch
        empty="Empty folder"
        icon={({ expanded }) => (expanded ? <FolderOpen /> : <Folder />)}
      >
        {render(node.children, value)}
      </TreeItem>
    );
  });
}

export default function TreeViewDemo() {
  return (
    <Tree
      aria-label="Files"
      selectionMode="single"
      defaultValue="src/app/dashboard/page.tsx"
      defaultExpanded={["src", "src/app", "src/app/dashboard"]}
      className="w-full max-w-xs"
    >
      {render(files)}
    </Tree>
  );
}
