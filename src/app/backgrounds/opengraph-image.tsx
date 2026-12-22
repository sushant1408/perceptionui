import { renderCard } from "@/components/og/card";
import { IMAGE } from "@/lib/share";

export const alt = "Backgrounds · PerceptionUI";
export const size = IMAGE;
export const contentType = "image/png";

export default function Image() {
  return renderCard({
    title: "Backgrounds",
    description: "Shaders and canvas scenes that sit behind your content, each one file with every setting as a prop.",
    address: "perceptionui.dev/backgrounds",
  });
}
