import { Field, FieldDescription, FieldLabel } from "@/registry/perception/ui/field";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/registry/perception/ui/select";

const departments = [
  { value: "engineering", label: "Engineering" },
  { value: "design", label: "Design" },
  { value: "marketing", label: "Marketing" },
  { value: "sales", label: "Sales" },
  { value: "support", label: "Customer support" },
];

export default function FieldSelect() {
  return (
    <Field name="department" className="w-full max-w-xs">
      <FieldLabel>Department</FieldLabel>
      <Select items={departments}>
        <SelectTrigger className="w-full">
          <SelectValue placeholder="Choose a department" />
        </SelectTrigger>
        <SelectContent>
          {departments.map((item) => (
            <SelectItem key={item.value} value={item.value}>
              {item.label}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
      <FieldDescription>Select your department or area of work.</FieldDescription>
    </Field>
  );
}
