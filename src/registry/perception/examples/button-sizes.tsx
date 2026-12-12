import { Settings } from "lucide-react";
import { Button } from "@/registry/perception/ui/button";

export default function ButtonSizes() {
  return (
    <div className="flex flex-col items-center gap-4">
      <div className="flex flex-wrap items-center justify-center gap-3">
        <Button size="sm" variant="outline">
          Small
        </Button>
        <Button variant="outline">Default</Button>
        <Button size="lg" variant="outline">
          Large
        </Button>
      </div>
      <div className="flex flex-wrap items-center justify-center gap-3">
        <Button size="icon-sm" variant="outline" aria-label="Settings">
          <Settings aria-hidden />
        </Button>
        <Button size="icon" variant="outline" aria-label="Settings">
          <Settings aria-hidden />
        </Button>
        <Button size="icon-lg" variant="outline" aria-label="Settings">
          <Settings aria-hidden />
        </Button>
      </div>
    </div>
  );
}
