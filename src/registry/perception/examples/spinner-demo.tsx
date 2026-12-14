import { Spinner } from "@/registry/perception/ui/spinner";

export default function SpinnerDemo() {
  return (
    <div className="flex items-center gap-2 text-sm text-muted-foreground">
      <Spinner />
      Syncing your workspace...
    </div>
  );
}
