import { Card, CardDescription, CardHeader, CardTitle } from "@/registry/perception/ui/card";
import { QuiltBackground } from "@/registry/perception/ui/quilt-background";

export default function QuiltBackgroundCard() {
  return (
    <Card className="relative h-64 w-full max-w-sm overflow-hidden">
      <QuiltBackground backgroundColor="var(--card)" />
      <CardHeader className="relative">
        <CardTitle>Usage this month</CardTitle>
        <CardDescription>The background takes the color of the card.</CardDescription>
      </CardHeader>
    </Card>
  );
}
