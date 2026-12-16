import { renderCard } from "@/components/og/card";
import { IMAGE } from "@/lib/share";

export const alt = "Components · PerceptionUI";
export const size = IMAGE;
export const contentType = "image/png";

export default function Image() {
  return renderCard({
    title: "Components",
    description: "Every PerceptionUI component, each with a live demo, its parts and its props.",
    address: "perceptionui.dev/components",
  });
}
