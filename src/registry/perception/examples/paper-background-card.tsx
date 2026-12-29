import { Card, CardDescription, CardHeader, CardTitle } from "@/registry/perception/ui/card";
import { PaperBackground } from "@/registry/perception/ui/paper-background";

export default function PaperBackgroundCard() {
  return (
    <Card className="relative h-64 w-full max-w-sm overflow-hidden">
      <PaperBackground color="color-mix(in oklab, var(--foreground) 5%, var(--card))" />
      <CardHeader className="relative">
        <CardTitle>Usage this month</CardTitle>
        <CardDescription>The background takes the color of the card.</CardDescription>
      </CardHeader>
    </Card>
  );
}
