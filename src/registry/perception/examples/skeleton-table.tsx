import { Skeleton } from "@/registry/perception/ui/skeleton";

export default function SkeletonTable() {
  return (
    <div className="flex w-full max-w-md flex-col">
      {[0, 1, 2, 3, 4].map((row) => (
        <div key={row} className="flex items-center gap-4 border-b py-3 last:border-0">
          <Skeleton className="h-4 w-20" />
          <Skeleton className="h-4 flex-1" />
          <Skeleton className="h-4 w-16" />
        </div>
      ))}
    </div>
  );
}
