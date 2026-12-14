import { ArrowRight, Plus } from "lucide-react";
import { Button } from "@/registry/perception/ui/button";

export default function ButtonWithIcon() {
  return (
    <div className="flex flex-wrap items-center justify-center gap-3">
      {/* data-icon trims the padding on the icon's side, so the button looks centered. */}
      <Button>
        <Plus data-icon="inline-start" aria-hidden />
        New project
      </Button>
      <Button variant="outline">
        Continue
        <ArrowRight data-icon="inline-end" aria-hidden />
      </Button>
    </div>
  );
}
