import { ArrowUpRight } from "lucide-react";
import { CircleText } from "@/registry/perception/ui/circle-text";

export default function CircleTextCenter() {
  return (
    <CircleText
      className="uppercase"
      center={
        <span className="grid size-14 place-items-center rounded-full bg-primary text-primary-foreground">
          <ArrowUpRight aria-hidden className="size-6" />
        </span>
      }
    >
      PerceptionUI · Components
    </CircleText>
  );
}
