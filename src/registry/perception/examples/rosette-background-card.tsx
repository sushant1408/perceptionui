import { Card, CardDescription, CardHeader, CardTitle } from "@/registry/perception/ui/card";
import { RosetteBackground } from "@/registry/perception/ui/rosette-background";

export default function RosetteBackgroundCard() {
  return (
    <Card className="relative h-64 w-full max-w-sm overflow-hidden">
      <RosetteBackground backgroundColor="var(--card)" originX={1} originY={1} size={1.3} />
      <CardHeader className="relative">
        <CardTitle>Usage this month</CardTitle>
        <CardDescription>The background takes the color of the card.</CardDescription>
      </CardHeader>
    </Card>
  );
}
