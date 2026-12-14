import { Badge } from "@/registry/perception/ui/badge";

export default function BadgeVariants() {
  return (
    <div className="flex flex-wrap items-center justify-center gap-2">
      <Badge>New</Badge>
      <Badge variant="secondary">Draft</Badge>
      <Badge variant="outline">v1.9.0</Badge>
      <Badge variant="destructive">Failed</Badge>
    </div>
  );
}
