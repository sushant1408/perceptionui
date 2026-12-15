import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/registry/perception/ui/tabs";

export default function TabsLine() {
  return (
    <Tabs defaultValue="overview" className="w-full max-w-md">
      <TabsList variant="line">
        <TabsTrigger value="overview">Overview</TabsTrigger>
        <TabsTrigger value="analytics">Analytics</TabsTrigger>
        <TabsTrigger value="reports">Reports</TabsTrigger>
      </TabsList>
      <TabsContent value="overview" className="text-muted-foreground">
        18,402 installs in the last 30 days, up 12% on the month before.
      </TabsContent>
      <TabsContent value="analytics" className="text-muted-foreground">
        64% of installs start from a component page people found through search.
      </TabsContent>
      <TabsContent value="reports" className="text-muted-foreground">
        The next report goes to 6 owners on Monday at 9:00.
      </TabsContent>
    </Tabs>
  );
}
