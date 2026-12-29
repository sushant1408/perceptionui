import { Card, CardDescription, CardHeader, CardTitle } from "@/registry/perception/ui/card";
import { DawnBackground } from "@/registry/perception/ui/dawn-background";

export default function DawnBackgroundCard() {
  return (
    <Card className="relative h-64 w-full max-w-sm overflow-hidden">
      <DawnBackground backgroundColor="var(--card)" height={0.6} />
      <CardHeader className="relative">
        <CardTitle>Usage this month</CardTitle>
        <CardDescription>The background takes the color of the card.</CardDescription>
      </CardHeader>
    </Card>
  );
}
