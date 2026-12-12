import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { ImageResponse } from "next/og";
import { logoSvg } from "@/components/brand/logo-geometry";

export const alt = "PerceptionUI: components that refuse to be boring";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

// Hex equivalents of the dark-theme tokens: the image renderer doesn't support oklch().
const INK = "#0e0f0c";
const PAPER = "#f1f3ef";
const ACID = "#bcf610";

// Satori reads TTF/OTF, not the WOFF2 that next/font serves.
const geistSemiBold = await readFile(
  join(process.cwd(), "node_modules/geist/dist/fonts/geist-sans/Geist-SemiBold.ttf"),
);
const mark = `data:image/svg+xml;base64,${Buffer.from(
  logoSvg({ front: "#71726e", back: ACID }, 200),
).toString("base64")}`;

/** Social card: mark and wordmark on ink, with the tagline in Acid. */
export default function OpengraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "center",
          gap: 48,
          padding: "0 96px",
          background: INK,
          fontFamily: "Geist",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 36 }}>
          <img src={mark} width={200} height={200} alt="" />
          <span style={{ fontSize: 96, letterSpacing: -4.32, color: PAPER }}>perceptionui</span>
        </div>
        {/* No letterSpacing here: the image renderer widens some word gaps unevenly when it's set. */}
        <span style={{ fontSize: 48, color: ACID }}>
          Components that refuse to be boring.
        </span>
      </div>
    ),
    {
      ...size,
      fonts: [{ name: "Geist", data: geistSemiBold, style: "normal", weight: 600 }],
    },
  );
}
