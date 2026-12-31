import { Card, CardDescription, CardHeader, CardTitle } from "@/registry/perception/ui/card";
import { GradientBackground } from "@/registry/perception/ui/gradient-background";

export default function GradientBackgroundCard() {
  return (
    <Card className="relative h-64 w-full max-w-sm overflow-hidden">
      <GradientBackground
        backgroundColor="var(--card)"
        pools={[
          { color: "#1f8a70", x: 88, y: 108, width: 80, height: 62 },
          { color: "#9bd34b", x: 104, y: 92, width: 46, height: 48 },
        ]}
      />
      <CardHeader className="relative">
        <CardTitle>Usage this month</CardTitle>
        <CardDescription>The background takes the color of the card.</CardDescription>
      </CardHeader>
    </Card>
  );
}
