import { AppWindow, Code } from "lucide-react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/registry/perception/ui/tabs";

export default function TabsIcons() {
  return (
    <Tabs defaultValue="preview" className="w-full max-w-md">
      <TabsList>
        <TabsTrigger value="preview">
          <AppWindow aria-hidden />
          Preview
        </TabsTrigger>
        <TabsTrigger value="code">
          <Code aria-hidden />
          Code
        </TabsTrigger>
      </TabsList>
      <TabsContent value="preview" className="text-muted-foreground">
        The component, live, with the theme you have on.
      </TabsContent>
      <TabsContent value="code" className="text-muted-foreground">
        The source you copy into your project.
      </TabsContent>
    </Tabs>
  );
}
