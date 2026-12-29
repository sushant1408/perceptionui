import { Card, CardDescription, CardHeader, CardTitle } from "@/registry/perception/ui/card";
import { LoopsBackground } from "@/registry/perception/ui/loops-background";

export default function LoopsBackgroundCard() {
  return (
    <Card className="relative h-64 w-full max-w-sm overflow-hidden">
      <LoopsBackground backgroundColor="var(--card)" cellSize={24} originX={0.35} originY={0.12} clearing={0.8} />
      <CardHeader className="relative">
        <CardTitle>Usage this month</CardTitle>
        <CardDescription>The background takes the color of the card.</CardDescription>
      </CardHeader>
    </Card>
  );
}
