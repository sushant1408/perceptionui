import { Card, CardDescription, CardHeader, CardTitle } from "@/registry/perception/ui/card";
import { SweepBackground } from "@/registry/perception/ui/sweep-background";

export default function SweepBackgroundCard() {
  return (
    <Card className="relative h-64 w-full max-w-sm overflow-hidden">
      <SweepBackground backgroundColor="var(--card)" originX={0.7} spread={60} />
      <CardHeader className="relative">
        <CardTitle>Usage this month</CardTitle>
        <CardDescription>The background takes the color of the card.</CardDescription>
      </CardHeader>
    </Card>
  );
}
