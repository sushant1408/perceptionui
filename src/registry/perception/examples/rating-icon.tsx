"use client";

import { Heart } from "lucide-react";
import { Rating } from "@/registry/perception/ui/rating";

export default function RatingIcon() {
  return (
    <Rating
      icon={Heart}
      defaultValue={4}
      aria-label="How much did you enjoy it?"
      getLabel={(value) => `${value} heart${value === 1 ? "" : "s"}`}
      className="[--rating-color:oklch(0.645_0.246_16.439)]"
    />
  );
}
