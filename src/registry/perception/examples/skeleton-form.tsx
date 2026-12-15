import { Skeleton } from "@/registry/perception/ui/skeleton";

export default function SkeletonForm() {
  return (
    <div className="flex w-full max-w-sm flex-col gap-5">
      {[0, 1].map((field) => (
        <div key={field} className="flex flex-col gap-2">
          <Skeleton className="h-3.5 w-24" />
          <Skeleton className="h-8 w-full rounded-lg pointer-coarse:h-11" />
        </div>
      ))}
      <Skeleton className="h-8 w-28 rounded-lg pointer-coarse:h-11" />
    </div>
  );
}
