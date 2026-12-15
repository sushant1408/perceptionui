import { ChevronRight, File, Folder } from "lucide-react";
import { Button } from "@/registry/perception/ui/button";
import { Card, CardContent, CardHeader } from "@/registry/perception/ui/card";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/registry/perception/ui/collapsible";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/registry/perception/ui/tabs";

type Entry = { name: string; children?: Entry[] };

const files: Entry[] = [
  {
    name: "components",
    children: [
      {
        name: "ui",
        children: [{ name: "accordion.tsx" }, { name: "collapsible.tsx" }, { name: "scroll-area.tsx" }, { name: "tabs.tsx" }],
      },
      {
        name: "docs",
        children: [
          {
            name: "customize",
            children: [{ name: "customize-panel.tsx" }, { name: "use-prefers-reduced-motion-with-fallback.ts" }],
          },
          { name: "component-preview.tsx" },
        ],
      },
    ],
  },
  { name: "lib", children: [{ name: "utils.ts" }] },
  { name: "package.json" },
  { name: "README.md" },
];

const outline = ["CollapsibleFileTree", "Entry", "files", "Tree"];

function Tree({ entry }: { entry: Entry }) {
  if (!entry.children) {
    return (
      <Button variant="ghost" size="sm" className="w-full min-w-0 justify-start">
        {/* Where a folder has its chevron, so file and folder names line up. */}
        <span aria-hidden className="size-4 shrink-0" />
        <File aria-hidden />
        <span className="truncate">{entry.name}</span>
      </Button>
    );
  }
  return (
    <Collapsible defaultOpen={entry.name === "components"}>
      <CollapsibleTrigger render={<Button variant="ghost" size="sm" className="w-full min-w-0 justify-start" />}>
        <ChevronRight
          aria-hidden
          className="transition-[rotate] duration-300 ease-[cubic-bezier(0.32,0.72,0,1)] in-data-panel-open:rotate-90 motion-reduce:transition-none"
        />
        <Folder aria-hidden />
        <span className="truncate">{entry.name}</span>
      </CollapsibleTrigger>
      <CollapsibleContent>
        <div className="ms-3.5 flex flex-col border-s ps-1.5">
          {entry.children.map((child) => (
            <Tree key={child.name} entry={child} />
          ))}
        </div>
      </CollapsibleContent>
    </Collapsible>
  );
}

export default function CollapsibleFileTree() {
  return (
    <Card size="sm" className="w-full max-w-64">
      <Tabs defaultValue="explorer">
        <CardHeader>
          <TabsList className="w-full">
            <TabsTrigger value="explorer">Explorer</TabsTrigger>
            <TabsTrigger value="outline">Outline</TabsTrigger>
          </TabsList>
        </CardHeader>
        <CardContent>
          <TabsContent value="explorer" className="flex flex-col">
            {files.map((entry) => (
              <Tree key={entry.name} entry={entry} />
            ))}
          </TabsContent>
          <TabsContent value="outline" className="flex flex-col gap-1 px-2 py-1 font-mono text-xs text-muted-foreground">
            {outline.map((symbol) => (
              <span key={symbol}>{symbol}</span>
            ))}
          </TabsContent>
        </CardContent>
      </Tabs>
    </Card>
  );
}
