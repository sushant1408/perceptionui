import { ToggleGroup, ToggleGroupItem } from "@/registry/perception/ui/toggle-group";

export default function ToggleGroupOutline() {
  return (
    <ToggleGroup variant="outline" spacing={0} defaultValue={["all"]} aria-label="Calls to show">
      <ToggleGroupItem value="all">All</ToggleGroupItem>
      <ToggleGroupItem value="missed">Missed</ToggleGroupItem>
    </ToggleGroup>
  );
}
