import { Field, FieldLabel } from "@/registry/perception/ui/field";
import { Select, SelectContent, SelectGroup, SelectItem, SelectLabel, SelectSeparator, SelectTrigger, SelectValue } from "@/registry/perception/ui/select";

const regions = [
  {
    label: "North America",
    zones: [
      ["est", "Eastern Standard Time (EST)"],
      ["cst", "Central Standard Time (CST)"],
      ["mst", "Mountain Standard Time (MST)"],
      ["pst", "Pacific Standard Time (PST)"],
      ["akst", "Alaska Standard Time (AKST)"],
      ["hst", "Hawaii Standard Time (HST)"],
    ],
  },
  {
    label: "Europe and Africa",
    zones: [
      ["gmt", "Greenwich Mean Time (GMT)"],
      ["cet", "Central European Time (CET)"],
      ["eet", "Eastern European Time (EET)"],
      ["west", "Western European Summer Time (WEST)"],
      ["cat", "Central Africa Time (CAT)"],
      ["eat", "East Africa Time (EAT)"],
    ],
  },
  {
    label: "Asia",
    zones: [
      ["msk", "Moscow Time (MSK)"],
      ["ist", "India Standard Time (IST)"],
      ["cst-china", "China Standard Time (CST)"],
      ["jst", "Japan Standard Time (JST)"],
      ["kst", "Korea Standard Time (KST)"],
      ["ist-indonesia", "Indonesia Central Standard Time (WITA)"],
    ],
  },
  {
    label: "Australia and Pacific",
    zones: [
      ["awst", "Australian Western Standard Time (AWST)"],
      ["acst", "Australian Central Standard Time (ACST)"],
      ["aest", "Australian Eastern Standard Time (AEST)"],
      ["nzst", "New Zealand Standard Time (NZST)"],
      ["fjt", "Fiji Time (FJT)"],
    ],
  },
] as const;

const items = regions.flatMap((region) => region.zones.map(([value, label]) => ({ value, label })));

export default function SelectScrollable() {
  return (
    <Field name="timezone" className="w-full max-w-72">
      <FieldLabel>Timezone</FieldLabel>
      <Select items={items}>
        <SelectTrigger className="w-full">
          <SelectValue placeholder="Select a timezone" />
        </SelectTrigger>
        <SelectContent>
          {regions.map((region, index) => (
            <SelectGroup key={region.label}>
              {index > 0 && <SelectSeparator />}
              <SelectLabel>{region.label}</SelectLabel>
              {region.zones.map(([value, label]) => (
                <SelectItem key={value} value={value}>
                  {label}
                </SelectItem>
              ))}
            </SelectGroup>
          ))}
        </SelectContent>
      </Select>
    </Field>
  );
}
