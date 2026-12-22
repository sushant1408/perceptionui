import { Card, CardDescription, CardHeader, CardTitle } from "@/registry/perception/ui/card";
import { WavesBackground } from "@/registry/perception/ui/waves-background";

export default function WavesBackgroundCard() {
  return (
    <Card className="relative h-64 w-full max-w-sm overflow-hidden">
      <WavesBackground accentColor="var(--brand)" />
      <CardHeader className="relative">
        <CardTitle>Usage this month</CardTitle>
        <CardDescription>The background sits inside the card, on the card&apos;s own surface.</CardDescription>
      </CardHeader>
    </Card>
  );
}
