import { Button } from "@/registry/perception/ui/button";
import { Spinner } from "@/registry/perception/ui/spinner";

export default function SpinnerPulse() {
  return (
    <div className="flex flex-wrap items-center gap-6">
      <Spinner variant="pulse" />
      <Spinner variant="pulse" className="size-6" />
      <Button variant="outline" disabled>
        <Spinner variant="pulse" data-icon="inline-start" />
        Connecting...
      </Button>
    </div>
  );
}
