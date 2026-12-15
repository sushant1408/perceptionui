import { Button } from "@/registry/perception/ui/button";
import { Spinner } from "@/registry/perception/ui/spinner";

export default function SpinnerDots() {
  return (
    <div className="flex flex-wrap items-center gap-6">
      <Spinner variant="dots" />
      <Spinner variant="dots" className="size-6" />
      <Button variant="outline" disabled>
        <Spinner variant="dots" data-icon="inline-start" />
        Thinking...
      </Button>
    </div>
  );
}
