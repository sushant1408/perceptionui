import { ArrowRight, Plus } from "lucide-react";
import { Button } from "@/registry/perception/ui/button";

export default function ButtonWithIcon() {
  return (
    <div className="flex flex-wrap items-center justify-center gap-3">
      {/* The icon side gets 2px less padding, so the button looks centered. */}
      <Button className="pl-2.5">
        <Plus aria-hidden />
        New project
      </Button>
      <Button variant="outline" className="pr-2.5">
        Continue
        <ArrowRight aria-hidden />
      </Button>
    </div>
  );
}
