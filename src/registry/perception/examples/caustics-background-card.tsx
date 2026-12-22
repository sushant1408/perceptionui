import { Card, CardDescription, CardHeader, CardTitle } from "@/registry/perception/ui/card";
import { CausticsBackground } from "@/registry/perception/ui/caustics-background";

export default function CausticsBackgroundCard() {
  return (
    <Card className="relative h-64 w-full max-w-sm overflow-hidden">
      <CausticsBackground accentColor="var(--brand)" />
      <CardHeader className="relative">
        <CardTitle>Usage this month</CardTitle>
        <CardDescription>The background sits inside the card, on the card&apos;s own surface.</CardDescription>
      </CardHeader>
    </Card>
  );
}
