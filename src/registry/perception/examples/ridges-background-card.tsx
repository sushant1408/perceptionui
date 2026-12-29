import { Card, CardDescription, CardHeader, CardTitle } from "@/registry/perception/ui/card";
import { RidgesBackground } from "@/registry/perception/ui/ridges-background";

export default function RidgesBackgroundCard() {
  return (
    <Card className="relative h-64 w-full max-w-sm overflow-hidden">
      <RidgesBackground backgroundColor="var(--card)" height={0.5} />
      <CardHeader className="relative">
        <CardTitle>Usage this month</CardTitle>
        <CardDescription>The background takes the color of the card.</CardDescription>
      </CardHeader>
    </Card>
  );
}
