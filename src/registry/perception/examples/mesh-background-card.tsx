import { Card, CardDescription, CardHeader, CardTitle } from "@/registry/perception/ui/card";
import { MeshBackground } from "@/registry/perception/ui/mesh-background";

export default function MeshBackgroundCard() {
  return (
    <Card className="relative h-64 w-full max-w-sm overflow-hidden">
      <MeshBackground backgroundColor="var(--card)" spread={0.8} />
      <CardHeader className="relative">
        <CardTitle>Usage this month</CardTitle>
        <CardDescription>The background takes the color of the card.</CardDescription>
      </CardHeader>
    </Card>
  );
}
