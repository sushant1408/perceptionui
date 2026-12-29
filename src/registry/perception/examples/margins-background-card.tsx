import { Card, CardDescription, CardHeader, CardTitle } from "@/registry/perception/ui/card";
import { MarginsBackground } from "@/registry/perception/ui/margins-background";

export default function MarginsBackgroundCard() {
  return (
    <Card className="relative h-64 w-full max-w-sm overflow-hidden">
      <MarginsBackground accentColor="var(--brand)" backgroundColor="var(--card)" column={0.96} band={0.03} />
      <CardHeader className="relative">
        <CardTitle>Usage this month</CardTitle>
        <CardDescription>The background takes the color of the card.</CardDescription>
      </CardHeader>
    </Card>
  );
}
