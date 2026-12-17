import { ArrowUpRight } from "lucide-react";
import { TextLoop } from "@/registry/perception/ui/text-loop";

export default function TextLoopCircle() {
  return (
    <TextLoop
      effect="circle"
      className="uppercase"
      center={
        <span className="grid size-14 place-items-center rounded-full bg-primary text-primary-foreground">
          <ArrowUpRight aria-hidden className="size-6" />
        </span>
      }
    >
      PerceptionUI · Components
    </TextLoop>
  );
}
