import { Progress, ProgressValue } from "@/registry/perception/ui/progress";

export default function ProgressCircular() {
  return (
    <div className="flex items-center gap-6">
      <Progress variant="circular" value={24} aria-label="Uploading photos" locale="en-US" />
      <Progress variant="circular" value={66} aria-label="Syncing files" locale="en-US">
        <ProgressValue />
      </Progress>
      <Progress variant="circular" value={null} aria-label="Preparing export" locale="en-US" />
    </div>
  );
}
