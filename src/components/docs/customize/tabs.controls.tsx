"use client";

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/registry/perception/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/registry/perception/ui/tabs";
import { unless } from "./code";
import type { ControlsDef } from "./types";

const panels = [
  {
    value: "overview",
    label: "Overview",
    title: "Overview",
    description: "How the workspace did over the last 30 days.",
    body: "Published components were installed 18,402 times, up 12% on the month before. Dialog and Select account for almost half of all installs.",
  },
  {
    value: "analytics",
    label: "Analytics",
    title: "Analytics",
    description: "Where installs come from and which pages people read first.",
    body: "Most installs start from the docs: 64% arrive on a component page from search, and the rest come from links shared in pull requests and team chats.",
  },
  {
    value: "reports",
    label: "Reports",
    title: "Reports",
    description: "Summaries sent to the workspace every Monday at 9:00.",
    body: "The next report goes to 6 owners and covers installs, docs searches with no results, and the components people opened but didn't copy.",
  },
  {
    value: "settings",
    label: "Settings",
    title: "Settings",
    description: "Who sees the reports and how long data is kept.",
    body: "Analytics data is kept for 13 months and then deleted. Only owners can change who receives the Monday report.",
  },
];

/** The Tabs demo with the panel's list variant. At defaults it renders exactly `tabs-demo.tsx`. */
export const tabsControls: ControlsDef = {
  controls: [{ kind: "select", prop: "variant", label: "Variant", options: ["default", "line"], default: "default", code: [{ tag: "TabsList", value: unless("default") }] }],
  render: (values) => (
    <Tabs defaultValue="overview" className="w-full max-w-md">
      <TabsList variant={values.variant === "default" ? undefined : "line"} className="w-full">
        {panels.map((p) => (
          <TabsTrigger key={p.value} value={p.value}>
            {p.label}
          </TabsTrigger>
        ))}
      </TabsList>
      {panels.map((p) => (
        <TabsContent key={p.value} value={p.value}>
          <Card>
            <CardHeader>
              <CardTitle>{p.title}</CardTitle>
              <CardDescription>{p.description}</CardDescription>
            </CardHeader>
            <CardContent className="text-sm text-muted-foreground">{p.body}</CardContent>
          </Card>
        </TabsContent>
      ))}
    </Tabs>
  ),
};
