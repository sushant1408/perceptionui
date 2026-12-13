import { Button } from "@/registry/perception/ui/button";
import { Popover, PopoverContent, PopoverDescription, PopoverHeader, PopoverTitle, PopoverTrigger } from "@/registry/perception/ui/popover";

const alignments = [
  ["start", "Start"],
  ["center", "Center"],
  ["end", "End"],
] as const;

export default function PopoverAlign() {
  return (
    <div className="flex flex-wrap gap-2">
      {alignments.map(([align, label]) => (
        <Popover key={align}>
          <PopoverTrigger render={<Button variant="outline" />}>{label}</PopoverTrigger>
          <PopoverContent align={align} className="w-56">
            <PopoverHeader>
              <PopoverTitle>Aligned to the {align}</PopoverTitle>
              <PopoverDescription>Its {align} edge lines up with the button&apos;s.</PopoverDescription>
            </PopoverHeader>
          </PopoverContent>
        </Popover>
      ))}
    </div>
  );
}
