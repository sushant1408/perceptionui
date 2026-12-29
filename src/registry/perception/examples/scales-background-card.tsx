import { Card, CardDescription, CardHeader, CardTitle } from "@/registry/perception/ui/card";
import { ScalesBackground } from "@/registry/perception/ui/scales-background";

export default function ScalesBackgroundCard() {
  return (
    <Card className="relative h-64 w-full max-w-sm overflow-hidden">
      <ScalesBackground backgroundColor="var(--card)" height={0.5} scaleSize={48} />
      <CardHeader className="relative">
        <CardTitle>Usage this month</CardTitle>
        <CardDescription>The background takes the color of the card.</CardDescription>
      </CardHeader>
    </Card>
  );
}
