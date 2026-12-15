import { Rating } from "@/registry/perception/ui/rating";

export default function RatingHalf() {
  return <Rating precision={0.5} defaultValue={3.5} aria-label="Rate this course" />;
}
