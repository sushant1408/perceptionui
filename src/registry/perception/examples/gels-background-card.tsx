import { Card, CardDescription, CardHeader, CardTitle } from "@/registry/perception/ui/card";
import { GelsBackground } from "@/registry/perception/ui/gels-background";

export default function GelsBackgroundCard() {
  return (
    <Card className="relative h-64 w-full max-w-sm overflow-hidden">
      <GelsBackground backgroundColor="var(--card)" sheetLength={0.72} sheetWidth={0.24} />
      <CardHeader className="relative">
        <CardTitle>Usage this month</CardTitle>
        <CardDescription>The background takes the color of the card.</CardDescription>
      </CardHeader>
    </Card>
  );
}
