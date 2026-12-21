import { Card, CardDescription, CardHeader, CardTitle } from "@/registry/perception/ui/card";
import { ConstellationBackground } from "@/registry/perception/ui/constellation-background";

export default function ConstellationBackgroundCard() {
  return (
    <Card className="relative h-64 w-full max-w-sm overflow-hidden">
      <ConstellationBackground accentColor="var(--brand)" />
      <CardHeader className="relative">
        <CardTitle>Usage this month</CardTitle>
        <CardDescription>The background sits inside the card, on the card&apos;s own surface.</CardDescription>
      </CardHeader>
    </Card>
  );
}
