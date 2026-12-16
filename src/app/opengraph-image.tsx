import { renderCard } from "@/components/og/card";
import { IMAGE } from "@/lib/share";

export const alt = "PerceptionUI: components that refuse to be boring";
export const size = IMAGE;
export const contentType = "image/png";

export default function Image() {
  return renderCard({
    home: true,
    title: "PerceptionUI",
    description: "Copy-paste React components built on Base UI and Tailwind CSS, with motion that has manners.",
    address: "perceptionui.dev",
  });
}
