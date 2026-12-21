"use client";

import { createContext, memo, useContext, useState } from "react";
import { Cell, Pie, PieChart, type PieSectorShapeProps, Sector } from "recharts";
import { Card, CardAction, CardContent, CardDescription, CardHeader, CardTitle } from "@/registry/perception/ui/card";
import {
  type ChartConfig,
  ChartContainer,
  ChartLegend,
  ChartLegendContent,
  ChartTooltip,
  ChartTooltipContent,
  useChartMotion,
} from "@/registry/perception/ui/chart";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/registry/perception/ui/select";

const data = [
  { month: "january", stars: 186, fill: "var(--color-january)" },
  { month: "february", stars: 305, fill: "var(--color-february)" },
  { month: "march", stars: 237, fill: "var(--color-march)" },
  { month: "april", stars: 173, fill: "var(--color-april)" },
  { month: "may", stars: 209, fill: "var(--color-may)" },
];

const config = {
  stars: { label: "Stars" },
  january: { label: "January", color: "var(--chart-1)" },
  february: { label: "February", color: "var(--chart-2)" },
  march: { label: "March", color: "var(--chart-3)" },
  april: { label: "April", color: "var(--chart-4)" },
  may: { label: "May", color: "var(--chart-5)" },
} satisfies ChartConfig;

// The menu opens outside the chart, where its --color-* variables don't reach, so it takes the --chart-* colors.
const months = data.map((row) => {
  const entry = config[row.month as Exclude<keyof typeof config, "stars">];
  return { value: row.month, label: entry.label, color: entry.color };
});
const count = new Intl.NumberFormat("en-US");

const Picked = createContext("");

/**
 * One slice. A single component for every render, so React keeps each slice and its transform
 * can ease: a new shape function would remount them.
 */
function Slice(props: PieSectorShapeProps) {
  const month = useContext(Picked);
  // Slide the picked slice 10px out along its middle; a transform eases where a new radius would jump.
  const angle = (-(props.midAngle ?? 0) * Math.PI) / 180;
  const out = props.payload.month === month ? 10 : 0;
  return (
    <Sector
      {...props}
      stroke="var(--card)"
      className="transition-[opacity,transform] duration-220 ease-[cubic-bezier(0.32,0.72,0,1)] motion-reduce:transition-none"
      style={{ transform: `translate(${(Math.cos(angle) * out).toFixed(2)}px, ${(Math.sin(angle) * out).toFixed(2)}px)` }}
    />
  );
}

// Made once: new children each render would make Recharts rebuild the slices and drop their transforms.
const cells = data.map((row) => <Cell key={row.month} fill={row.fill} />);

/**
 * The slices, inside the chart so they can read its motion. Memoized with no props: Recharts makes
 * new slice elements whenever the pie re-renders, so a pick reaches only each Slice, through context.
 */
const Slices = memo(function Slices() {
  const motion = useChartMotion("pie");
  return (
    <Pie data={data} dataKey="stars" nameKey="month" innerRadius={56} startAngle={90} endAngle={-270} shape={Slice} rootTabIndex={-1} {...motion}>
      {cells}
    </Pie>
  );
});

export default function ChartPieInteractive() {
  const [month, setMonth] = useState("february");
  const picked = data.find((row) => row.month === month) ?? data[0];
  return (
    <Card className="w-full max-w-sm">
      <CardHeader>
        <CardTitle>Stars by month</CardTitle>
        <CardDescription>Pick a month to pull out its slice.</CardDescription>
        <CardAction>
          <Select items={months} value={month} onValueChange={(value) => value && setMonth(value)}>
            <SelectTrigger size="sm" className="w-32" aria-label="Month">
              <SelectValue />
            </SelectTrigger>
            <SelectContent align="end">
              {months.map((item) => (
                <SelectItem key={item.value} value={item.value}>
                  <span aria-hidden className="size-2.5 shrink-0 rounded-[2px]" style={{ backgroundColor: item.color }} />
                  {item.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </CardAction>
      </CardHeader>
      <CardContent>
        <Picked value={month}>
          <div className="relative">
          <ChartContainer config={config} className="mx-auto aspect-square h-72">
          <PieChart accessibilityLayer>
            <ChartTooltip cursor={false} content={<ChartTooltipContent nameKey="month" hideLabel />} />
            <ChartLegend content={<ChartLegendContent nameKey="month" className="flex-wrap gap-x-4 gap-y-2" />} />
            <Slices />
          </PieChart>
          </ChartContainer>
          {/* The picked month's count, in the hole: above the legend, so centered on the pie, not the box. */}
          <div aria-hidden className="pointer-events-none absolute inset-x-0 top-0 flex h-[calc(100%-2.75rem)] flex-col items-center justify-center">
            <span className="text-2xl font-semibold tabular-nums">{count.format(picked.stars)}</span>
            <span className="text-xs text-muted-foreground">Stars</span>
          </div>
        </div>
        </Picked>
      </CardContent>
    </Card>
  );
}
