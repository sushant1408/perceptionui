import { ChartLine, FileText, LayoutGrid, Settings } from "lucide-react";
import { Tabs, TabsContent, TabsLabel, TabsList, TabsTrigger } from "@/registry/perception/ui/tabs";

const tabs = [
  { value: "overview", label: "Overview", icon: LayoutGrid, text: "Traffic, signups and revenue for the last 30 days." },
  { value: "analytics", label: "Analytics", icon: ChartLine, text: "Where visitors come from and what they do next." },
  { value: "reports", label: "Reports", icon: FileText, text: "Monthly summaries, ready to share with your team." },
  { value: "settings", label: "Settings", icon: Settings, text: "Who can see this dashboard, and how often it refreshes." },
];

export default function TabsActiveLabel() {
  return (
    <Tabs defaultValue="overview" className="w-full max-w-md">
      <TabsList labels="active">
        {tabs.map((tab) => (
          <TabsTrigger key={tab.value} value={tab.value}>
            <tab.icon aria-hidden />
            <TabsLabel>{tab.label}</TabsLabel>
          </TabsTrigger>
        ))}
      </TabsList>
      {tabs.map((tab) => (
        <TabsContent key={tab.value} value={tab.value} className="text-muted-foreground">
          {tab.text}
        </TabsContent>
      ))}
    </Tabs>
  );
}
