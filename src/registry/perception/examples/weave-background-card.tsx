import { Card, CardDescription, CardHeader, CardTitle } from "@/registry/perception/ui/card";
import { WeaveBackground } from "@/registry/perception/ui/weave-background";

export default function WeaveBackgroundCard() {
  return (
    <Card className="relative h-64 w-full max-w-sm overflow-hidden">
      <WeaveBackground accentColor="var(--brand)" />
      <CardHeader className="relative">
        <CardTitle>Usage this month</CardTitle>
        <CardDescription>The background sits inside the card, on the card&apos;s own surface.</CardDescription>
      </CardHeader>
    </Card>
  );
}
