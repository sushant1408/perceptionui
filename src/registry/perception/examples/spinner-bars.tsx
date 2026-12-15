import { Button } from "@/registry/perception/ui/button";
import { Spinner } from "@/registry/perception/ui/spinner";

export default function SpinnerBars() {
  return (
    <div className="flex flex-wrap items-center gap-6">
      <Spinner variant="bars" />
      <Spinner variant="bars" className="size-6" />
      <Button variant="outline" disabled>
        <Spinner variant="bars" data-icon="inline-start" />
        Uploading...
      </Button>
    </div>
  );
}
