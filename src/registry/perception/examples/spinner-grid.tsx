import { Button } from "@/registry/perception/ui/button";
import { Spinner } from "@/registry/perception/ui/spinner";

export default function SpinnerGrid() {
  return (
    <div className="flex flex-wrap items-center gap-6">
      <Spinner variant="grid" />
      <Spinner variant="grid" className="size-6" />
      <Button variant="outline" disabled>
        <Spinner variant="grid" data-icon="inline-start" />
        Generating...
      </Button>
    </div>
  );
}
