import { Progress, ProgressLabel, ProgressValue } from "@/registry/perception/ui/progress";

export default function ProgressLabelExample() {
  return (
    <Progress value={56} locale="en-US" className="w-full max-w-sm">
      <ProgressLabel>Uploading launch-video-final-1080p.mp4</ProgressLabel>
      <ProgressValue />
    </Progress>
  );
}
