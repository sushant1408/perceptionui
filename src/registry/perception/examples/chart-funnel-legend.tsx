"use client";

import { Funnel, FunnelChart } from "recharts";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/registry/perception/ui/card";
import {
  type ChartConfig,
  ChartContainer,
  ChartLegend,
  ChartLegendContent,
  ChartTooltip,
  ChartTooltipContent,
  useChartMotion,
} from "@/registry/perception/ui/chart";

const data = [
  { step: "started", people: 1200, fill: "var(--color-started)" },
  { step: "details", people: 860, fill: "var(--color-details)" },
  { step: "payment", people: 540, fill: "var(--color-payment)" },
  { step: "paid", people: 410, fill: "var(--color-paid)" },
];

const config = {
  people: { label: "People" },
  started: { label: "Started checkout", color: "var(--chart-1)" },
  details: { label: "Added details", color: "var(--chart-2)" },
  payment: { label: "Reached payment", color: "var(--chart-3)" },
  paid: { label: "Paid", color: "var(--chart-4)" },
} satisfies ChartConfig;

/** The steps, inside the chart so they can read its motion. The legend fades the others. */
function Steps() {
  const motion = useChartMotion("funnel");
  return <Funnel data={data} dataKey="people" nameKey="step" stroke="var(--card)" strokeWidth={2} lastShapeType="rectangle" {...motion} />;
}

export default function ChartFunnelLegend() {
  return (
    <Card className="w-full max-w-md">
      <CardHeader>
        <CardTitle>Checkout</CardTitle>
        <CardDescription>How many people reached each step this week.</CardDescription>
      </CardHeader>
      <CardContent>
        <ChartContainer config={config} className="mx-auto aspect-auto h-64 w-full max-w-xs">
          <FunnelChart accessibilityLayer>
            <ChartTooltip cursor={false} content={<ChartTooltipContent nameKey="step" hideLabel />} />
            <ChartLegend content={<ChartLegendContent nameKey="step" className="flex-wrap gap-x-4 gap-y-2" />} />
            <Steps />
          </FunnelChart>
        </ChartContainer>
      </CardContent>
    </Card>
  );
}
