import { Card, CardDescription, CardHeader, CardTitle } from "@/registry/perception/ui/card";
import { BlueprintBackground } from "@/registry/perception/ui/blueprint-background";

export default function BlueprintBackgroundCard() {
  return (
    <Card className="relative h-64 w-full max-w-sm overflow-hidden">
      <BlueprintBackground accentColor="var(--brand)" backgroundColor="var(--card)" />
      <CardHeader className="relative">
        <CardTitle>Usage this month</CardTitle>
        <CardDescription>The background takes the color of the card.</CardDescription>
      </CardHeader>
    </Card>
  );
}
