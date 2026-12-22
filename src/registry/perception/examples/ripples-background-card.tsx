import { Card, CardDescription, CardHeader, CardTitle } from "@/registry/perception/ui/card";
import { RipplesBackground } from "@/registry/perception/ui/ripples-background";

export default function RipplesBackgroundCard() {
  return (
    <Card className="relative h-64 w-full max-w-sm overflow-hidden">
      <RipplesBackground accentColor="var(--brand)" />
      <CardHeader className="relative">
        <CardTitle>Usage this month</CardTitle>
        <CardDescription>The background sits inside the card, on the card&apos;s own surface.</CardDescription>
      </CardHeader>
    </Card>
  );
}
