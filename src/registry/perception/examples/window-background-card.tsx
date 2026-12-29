import { Card, CardDescription, CardHeader, CardTitle } from "@/registry/perception/ui/card";
import { WindowBackground } from "@/registry/perception/ui/window-background";

export default function WindowBackgroundCard() {
  return (
    <Card className="relative h-64 w-full max-w-sm overflow-hidden">
      <WindowBackground backgroundColor="color-mix(in oklab, oklch(0.58 0.07 50) 22%, var(--card))" originX={1.02} />
      <CardHeader className="relative">
        <CardTitle>Usage this month</CardTitle>
        <CardDescription>The background takes the color of the card.</CardDescription>
      </CardHeader>
    </Card>
  );
}
