import { Card, CardDescription, CardHeader, CardTitle } from "@/registry/perception/ui/card";
import { ArcsBackground } from "@/registry/perception/ui/arcs-background";

export default function ArcsBackgroundCard() {
  return (
    <Card className="relative h-64 w-full max-w-sm overflow-hidden">
      <ArcsBackground backgroundColor="var(--card)" />
      <CardHeader className="relative">
        <CardTitle>Usage this month</CardTitle>
        <CardDescription>The background takes the color of the card.</CardDescription>
      </CardHeader>
    </Card>
  );
}
