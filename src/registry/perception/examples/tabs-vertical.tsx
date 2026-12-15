import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/registry/perception/ui/tabs";

export default function TabsVertical() {
  return (
    <Tabs defaultValue="account" orientation="vertical" className="w-full max-w-md">
      <TabsList>
        <TabsTrigger value="account">Account</TabsTrigger>
        <TabsTrigger value="password">Password</TabsTrigger>
        <TabsTrigger value="notifications">Notifications</TabsTrigger>
      </TabsList>
      <TabsContent value="account" className="text-muted-foreground">
        Your name, avatar and the email address people see when you share a component.
      </TabsContent>
      <TabsContent value="password" className="text-muted-foreground">
        Change your password, or sign out of every other device at once.
      </TabsContent>
      <TabsContent value="notifications" className="text-muted-foreground">
        Choose which emails you get: the Monday report, review requests and mentions.
      </TabsContent>
    </Tabs>
  );
}
