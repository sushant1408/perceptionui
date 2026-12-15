import { Button } from "@/registry/perception/ui/button";
import { Spinner } from "@/registry/perception/ui/spinner";

export default function SpinnerArc() {
  return (
    <div className="flex flex-wrap items-center gap-6">
      <Spinner variant="arc" />
      <Spinner variant="arc" className="size-6" />
      <Button variant="outline" disabled>
        <Spinner variant="arc" data-icon="inline-start" />
        Loading...
      </Button>
    </div>
  );
}
