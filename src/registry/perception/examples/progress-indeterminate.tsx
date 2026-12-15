import { Progress, ProgressLabel } from "@/registry/perception/ui/progress";

export default function ProgressIndeterminate() {
  return (
    <Progress value={null} locale="en-US" className="w-full max-w-sm">
      <ProgressLabel>Preparing your export</ProgressLabel>
    </Progress>
  );
}
