"use client";

import { File, FileCode, FileImage, FileText, Folder, FolderOpen, Minus, Plus } from "lucide-react";
import { Tree, TreeItem } from "@/registry/perception/ui/tree-view";
import { addImport, setAttribute } from "./code";
import type { ControlsDef } from "./types";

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

const selected = "src/app/dashboard/page.tsx";

/** The file tree with the panel's selection mode and lines. At defaults it renders exactly `tree-view-demo.tsx`. */
export const treeViewControls: ControlsDef = {
  controls: [
    {
      kind: "select",
      prop: "selectionMode",
      label: "Selection",
      options: ["none", "single", "multiple"],
      default: "single",
      code: [
        { tag: "Tree", value: (choice) => (choice === "none" ? null : String(choice)) },
        {
          tag: "Tree",
          prop: "defaultValue",
          value: (choice) => (choice === "multiple" ? { expr: `["${selected}"]` } : choice === "single" ? selected : null),
        },
      ],
    },
    { kind: "toggle", prop: "lines", label: "Lines", default: true, code: [{ tag: "Tree", value: (choice) => (choice ? null : false) }] },
    {
      kind: "select",
      prop: "expandIcon",
      label: "Expand icon",
      options: ["chevron", "plus and minus", "none"],
      default: "chevron",
      code: (source, choice) => {
        if (choice === "none") return setAttribute(source, "Tree", "expandIcon", { expr: "null" }, { first: true });
        const withIcons = setAttribute(source, "Tree", "collapseIcon", { expr: "<Minus />" }, { first: true });
        const both = setAttribute(withIcons, "Tree", "expandIcon", { expr: "<Plus />" }, { first: true });
        return addImport(addImport(both, "lucide-react", "Minus"), "lucide-react", "Plus");
      },
    },
  ],
  render: (values) => {
    const lines = values.lines ? undefined : false;
    const icons =
      values.expandIcon === "none"
        ? { expandIcon: null }
        : values.expandIcon === "plus and minus"
          ? { expandIcon: <Plus />, collapseIcon: <Minus /> }
          : {};
    const common = { "aria-label": "Files", defaultExpanded: ["src", "src/app", "src/app/dashboard"], className: "w-full max-w-xs", lines, ...icons };
    // Each mode is its own tree, so switching starts from that mode's default selection.
    if (values.selectionMode === "none") return <Tree key="none" {...common}>{render(files)}</Tree>;
    if (values.selectionMode === "multiple")
      return (
        <Tree key="multiple" selectionMode="multiple" defaultValue={[selected]} {...common}>
          {render(files)}
        </Tree>
      );
    return (
      <Tree
        aria-label="Files"
        selectionMode="single"
        defaultValue={selected}
        defaultExpanded={["src", "src/app", "src/app/dashboard"]}
        className="w-full max-w-xs"
        lines={lines}
        {...icons}
      >
        {render(files)}
      </Tree>
    );
  },
};
