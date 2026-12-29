import { Card, CardDescription, CardHeader, CardTitle } from "@/registry/perception/ui/card";
import { PinholesBackground } from "@/registry/perception/ui/pinholes-background";

export default function PinholesBackgroundCard() {
  return (
    <Card className="relative h-64 w-full max-w-sm overflow-hidden">
      <PinholesBackground backgroundColor="var(--card)" originX={0.35} originY={0.1} clearing={0.8} />
      <CardHeader className="relative">
        <CardTitle>Usage this month</CardTitle>
        <CardDescription>The background takes the color of the card.</CardDescription>
      </CardHeader>
    </Card>
  );
}
