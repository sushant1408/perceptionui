import { ToggleGroup, ToggleGroupItem } from "@/registry/perception/ui/toggle-group";

const spacings = [0, 1, 2] as const;

export default function ToggleGroupSpacing() {
  return (
    <div className="flex flex-col items-start gap-4">
      {spacings.map((spacing) => (
        <ToggleGroup key={spacing} spacing={spacing} variant="outline" size="sm" defaultValue={["week"]} aria-label={`Range, spacing ${spacing}`}>
          <ToggleGroupItem value="day">Day</ToggleGroupItem>
          <ToggleGroupItem value="week">Week</ToggleGroupItem>
          <ToggleGroupItem value="month">Month</ToggleGroupItem>
        </ToggleGroup>
      ))}
    </div>
  );
}
