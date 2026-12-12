import { Field, FieldDescription, FieldLabel } from "@/registry/perception/ui/field";
import { ToggleGroup, ToggleGroupItem } from "@/registry/perception/ui/toggle-group";

const weights = [
  { value: "light", label: "Light", className: "font-light" },
  { value: "regular", label: "Regular", className: "font-normal" },
  { value: "medium", label: "Medium", className: "font-medium" },
  { value: "bold", label: "Bold", className: "font-bold" },
] as const;

export default function ToggleGroupCustom() {
  return (
    <Field className="w-fit">
      <FieldLabel id="font-weight-label">Font weight</FieldLabel>
      <ToggleGroup
        variant="outline"
        defaultValue={["regular"]}
        aria-labelledby="font-weight-label"
        aria-describedby="font-weight-description"
      >
        {weights.map((weight) => (
          <ToggleGroupItem
            key={weight.value}
            value={weight.value}
            className="h-auto min-w-16 flex-col gap-1 px-3 py-2.5 pointer-coarse:h-auto pointer-coarse:min-w-16"
          >
            <span aria-hidden className={`text-xl leading-none text-foreground ${weight.className}`}>
              Aa
            </span>
            <span className="text-xs">{weight.label}</span>
          </ToggleGroupItem>
        ))}
      </ToggleGroup>
      <FieldDescription id="font-weight-description">Used for headings across your site.</FieldDescription>
    </Field>
  );
}
