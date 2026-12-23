import { renderCard } from "@/components/og/card";
import { IMAGE } from "@/lib/share";

export const alt = "Orbs · PerceptionUI";
export const size = IMAGE;
export const contentType = "image/png";

export default function Image() {
  return renderCard({
    title: "Orbs",
    description: "Animated orbs for assistants that can react to a voice, each one file with every setting as a prop.",
    address: "perceptionui.dev/orbs",
  });
}
