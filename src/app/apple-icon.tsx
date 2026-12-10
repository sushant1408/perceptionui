import { ImageResponse } from "next/og";
import { logoSvg } from "@/components/brand/logo-geometry";

export const size = { width: 180, height: 180 };
export const contentType = "image/png";

// Image renderers can't resolve CSS variables or oklch(), so the dark-theme colors are spelled in hex.
const INK = "#0e0f0c";
const mark = `data:image/svg+xml;base64,${Buffer.from(
  logoSvg({ front: "#71726e", back: "#bcf610" }, 120),
).toString("base64")}`;

/** Home-screen icon: the dark-theme mark on an ink tile (iOS rounds the corners itself). */
export default function AppleIcon() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          background: INK,
        }}
      >
        <img src={mark} width={120} height={120} alt="" />
      </div>
    ),
    size,
  );
}
