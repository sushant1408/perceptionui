import { Card, CardDescription, CardHeader, CardTitle } from "@/registry/perception/ui/card";
import { MoireBackground } from "@/registry/perception/ui/moire-background";

export default function MoireBackgroundCard() {
  return (
    <Card className="relative h-64 w-full max-w-sm overflow-hidden">
      <MoireBackground accentColor="var(--brand)" />
      <CardHeader className="relative">
        <CardTitle>Usage this month</CardTitle>
        <CardDescription>The background sits inside the card, on the card&apos;s own surface.</CardDescription>
      </CardHeader>
    </Card>
  );
}
