import { renderCard } from "@/components/og/card";
import { IMAGE } from "@/lib/share";

export const alt = "Text animations · PerceptionUI";
export const size = IMAGE;
export const contentType = "image/png";

export default function Image() {
  return renderCard({
    title: "Text animations",
    description: "Entrances, loops, word swaps, numbers, pointer and scroll effects, each with its own page and settings.",
    address: "perceptionui.dev/text-animations",
  });
}
