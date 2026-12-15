import { Rating } from "@/registry/perception/ui/rating";

const reviews = new Intl.NumberFormat("en-US").format(1284);

export default function RatingReadonly() {
  return (
    <div className="flex items-center gap-2">
      <Rating readOnly value={4.3} size="sm" />
      <p className="text-sm text-muted-foreground tabular-nums">
        <span className="font-medium text-foreground">4.3</span> ({reviews} reviews)
      </p>
    </div>
  );
}
