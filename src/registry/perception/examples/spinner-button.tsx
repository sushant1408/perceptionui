import { Button } from "@/registry/perception/ui/button";
import { Spinner } from "@/registry/perception/ui/spinner";

export default function SpinnerButton() {
  return (
    <div className="flex flex-wrap items-center justify-center gap-3">
      <Button size="sm" disabled>
        <Spinner data-icon="inline-start" />
        Publishing
      </Button>
      <Button variant="secondary" disabled>
        <Spinner data-icon="inline-start" />
        Uploading 3 files
      </Button>
      <Button variant="outline" size="icon" disabled aria-label="Refreshing">
        <Spinner />
      </Button>
    </div>
  );
}
