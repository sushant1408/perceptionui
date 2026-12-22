import { Card, CardDescription, CardHeader, CardTitle } from "@/registry/perception/ui/card";
import { FlutedBackground } from "@/registry/perception/ui/fluted-background";

export default function FlutedBackgroundCard() {
  return (
    <Card className="relative h-64 w-full max-w-sm overflow-hidden">
      <FlutedBackground accentColor="var(--brand)" />
      <CardHeader className="relative">
        <CardTitle>Usage this month</CardTitle>
        <CardDescription>The background sits inside the card, on the card&apos;s own surface.</CardDescription>
      </CardHeader>
    </Card>
  );
}
