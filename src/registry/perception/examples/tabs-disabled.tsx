import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/registry/perception/ui/tabs";

export default function TabsDisabled() {
  return (
    <Tabs defaultValue="home" className="w-full max-w-md">
      <TabsList>
        <TabsTrigger value="home">Home</TabsTrigger>
        <TabsTrigger value="billing">Billing</TabsTrigger>
        <TabsTrigger value="team" disabled>
          Team (upgrade to unlock)
        </TabsTrigger>
      </TabsList>
      <TabsContent value="home" className="text-muted-foreground">
        Everything you published this week, newest first.
      </TabsContent>
      <TabsContent value="billing" className="text-muted-foreground">
        You&apos;re on the Free plan. Your next invoice is $0.00.
      </TabsContent>
    </Tabs>
  );
}
