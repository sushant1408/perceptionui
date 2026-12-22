import { Card, CardDescription, CardHeader, CardTitle } from "@/registry/perception/ui/card";
import { HalftoneBackground } from "@/registry/perception/ui/halftone-background";

export default function HalftoneBackgroundCard() {
  return (
    <Card className="relative h-64 w-full max-w-sm overflow-hidden">
      <HalftoneBackground accentColor="var(--brand)" />
      <CardHeader className="relative">
        <CardTitle>Usage this month</CardTitle>
        <CardDescription>The background sits inside the card, on the card&apos;s own surface.</CardDescription>
      </CardHeader>
    </Card>
  );
}
