import { Card, CardDescription, CardHeader, CardTitle } from "@/registry/perception/ui/card";
import { WashBackground } from "@/registry/perception/ui/wash-background";

export default function WashBackgroundCard() {
  return (
    <Card className="relative h-64 w-full max-w-sm overflow-hidden">
      <WashBackground backgroundColor="var(--card)" className="top-[30%]" size={0.8} />
      <CardHeader className="relative">
        <CardTitle>Usage this month</CardTitle>
        <CardDescription>The background takes the color of the card.</CardDescription>
      </CardHeader>
    </Card>
  );
}
