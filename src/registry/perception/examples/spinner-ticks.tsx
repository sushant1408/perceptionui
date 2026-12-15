import { Button } from "@/registry/perception/ui/button";
import { Spinner } from "@/registry/perception/ui/spinner";

export default function SpinnerTicks() {
  return (
    <div className="flex flex-wrap items-center gap-6">
      <Spinner variant="ticks" />
      <Spinner variant="ticks" className="size-6" />
      <Button variant="outline" disabled>
        <Spinner variant="ticks" data-icon="inline-start" />
        Loading...
      </Button>
    </div>
  );
}
