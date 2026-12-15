import { Spinner } from "@/registry/perception/ui/spinner";

const variants = ["refresh-cw", "refresh-ccw", "rotate-cw", "rotate-ccw", "loader", "disc-3"] as const;

export default function SpinnerIcons() {
  return (
    <div className="flex flex-wrap items-center gap-6">
      {variants.map((variant) => (
        <Spinner key={variant} variant={variant} className="size-5" />
      ))}
    </div>
  );
}
