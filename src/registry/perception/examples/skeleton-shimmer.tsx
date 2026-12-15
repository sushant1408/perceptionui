import { Card, CardContent, CardHeader } from "@/registry/perception/ui/card";
import { Skeleton, SkeletonGroup } from "@/registry/perception/ui/skeleton";

export default function SkeletonShimmer() {
  return (
    <SkeletonGroup variant="shimmer" className="w-full max-w-xs">
      <Card>
        <CardHeader>
          <Skeleton className="h-4 w-2/3" />
          <Skeleton className="h-4 w-1/2" />
        </CardHeader>
        <CardContent>
          <Skeleton className="aspect-video w-full rounded-lg" />
        </CardContent>
      </Card>
    </SkeletonGroup>
  );
}
