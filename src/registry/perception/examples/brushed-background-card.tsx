import { Card, CardDescription, CardHeader, CardTitle } from "@/registry/perception/ui/card";
import { BrushedBackground } from "@/registry/perception/ui/brushed-background";

export default function BrushedBackgroundCard() {
  return (
    <Card className="relative h-64 w-full max-w-sm overflow-hidden">
      <BrushedBackground color="color-mix(in oklab, var(--foreground) 10%, var(--card))" />
      <CardHeader className="relative">
        <CardTitle>Usage this month</CardTitle>
        <CardDescription>The background takes the color of the card.</CardDescription>
      </CardHeader>
    </Card>
  );
}
