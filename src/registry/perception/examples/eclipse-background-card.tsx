import { Card, CardDescription, CardHeader, CardTitle } from "@/registry/perception/ui/card";
import { EclipseBackground } from "@/registry/perception/ui/eclipse-background";

export default function EclipseBackgroundCard() {
  return (
    <Card className="relative h-64 w-full max-w-sm overflow-hidden">
      <EclipseBackground backgroundColor="var(--card)" originY={0.72} glow={0.3} />
      <CardHeader className="relative">
        <CardTitle>Usage this month</CardTitle>
        <CardDescription>The background takes the color of the card.</CardDescription>
      </CardHeader>
    </Card>
  );
}
