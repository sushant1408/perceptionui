import { renderCard } from "@/components/og/card";
import { IMAGE } from "@/lib/share";

export const alt = "Utilities · PerceptionUI";
export const size = IMAGE;
export const contentType = "image/png";

export default function Image() {
  return renderCard({
    title: "Utilities",
    description: "The motion and CSS behind the components, for your own elements.",
    address: "perceptionui.dev/utilities",
  });
}
