import { renderCard } from "@/components/og/card";
import { IMAGE } from "@/lib/share";

export const alt = "Charts · PerceptionUI";
export const size = IMAGE;
export const contentType = "image/png";

export default function Image() {
  return renderCard({
    title: "Charts",
    description: "Area, bar, line, pie, radar, radial, scatter, composed and funnel, each with a page that says when to use it.",
    address: "perceptionui.dev/charts",
  });
}
