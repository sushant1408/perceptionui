import { Skeleton, SkeletonGroup } from "@/registry/perception/ui/skeleton";

export default function SkeletonWave() {
  return (
    <SkeletonGroup variant="wave" className="flex w-full max-w-sm flex-col gap-4">
      {Array.from({ length: 6 }, (_, row) => (
        <div key={row} className="flex items-center gap-3">
          <Skeleton className="size-10 rounded-full" />
          <div className="flex flex-1 flex-col gap-2">
            <Skeleton className="h-4 w-3/4" />
            <Skeleton className="h-3 w-1/2" />
          </div>
        </div>
      ))}
    </SkeletonGroup>
  );
}
