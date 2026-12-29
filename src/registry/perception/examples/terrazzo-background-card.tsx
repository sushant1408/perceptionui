import { Card, CardDescription, CardHeader, CardTitle } from "@/registry/perception/ui/card";
import { TerrazzoBackground } from "@/registry/perception/ui/terrazzo-background";

export default function TerrazzoBackgroundCard() {
  return (
    <Card className="relative h-64 w-full max-w-sm overflow-hidden">
      <TerrazzoBackground backgroundColor="var(--card)" scale={0.7} originX={0.35} originY={0.12} clearing={0.8} />
      <CardHeader className="relative">
        <CardTitle>Usage this month</CardTitle>
        <CardDescription>The background takes the color of the card.</CardDescription>
      </CardHeader>
    </Card>
  );
}
