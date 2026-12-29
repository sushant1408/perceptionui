import { Card, CardDescription, CardHeader, CardTitle } from "@/registry/perception/ui/card";
import { SlatsBackground } from "@/registry/perception/ui/slats-background";

export default function SlatsBackgroundCard() {
  return (
    <Card className="relative h-64 w-full max-w-sm overflow-hidden">
      <SlatsBackground backgroundColor="var(--card)" base={0.16} rise={0.4} />
      <CardHeader className="relative">
        <CardTitle>Usage this month</CardTitle>
        <CardDescription>The background takes the color of the card.</CardDescription>
      </CardHeader>
    </Card>
  );
}
