import { Button } from "@/registry/perception/ui/button";
import { Spinner } from "@/registry/perception/ui/spinner";

export default function ButtonSpinner() {
  return (
    <div className="flex flex-wrap items-center justify-center gap-3">
      {/* Disabled while the work runs, with the spinner on whichever side reads best. */}
      <Button disabled>
        <Spinner data-icon="inline-start" />
        Generating
      </Button>
      <Button variant="outline" disabled>
        Downloading
        <Spinner data-icon="inline-end" />
      </Button>
    </div>
  );
}
