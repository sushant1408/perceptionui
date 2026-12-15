import { Rating } from "@/registry/perception/ui/rating";

export default function RatingSizes() {
  return (
    <div className="flex flex-col items-center gap-4">
      <Rating readOnly value={4} size="sm" />
      <Rating readOnly value={4} />
      <Rating readOnly value={4} size="lg" />
    </div>
  );
}
