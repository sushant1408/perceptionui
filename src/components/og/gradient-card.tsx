/* eslint-disable @next/next/no-img-element -- the image renderer draws plain img elements */
import { crc32, deflateSync } from "node:zlib";
import { ImageResponse } from "next/og";
import { type Gradient, THEME_BACKGROUND } from "@/lib/gradient/model";
import { rasterize } from "@/lib/gradient/raster";
import { IMAGE } from "@/lib/share";
import { INK, loadFonts, markSrc, MUTED, PAPER } from "./assets";

/** Pixels as a PNG address, since the image renderer can't draw a gradient of this kind itself. */
function pngSrc(pixels: Uint8ClampedArray, width: number, height: number) {
  const rows = Buffer.alloc(height * (width * 4 + 1));
  for (let row = 0; row < height; row++) rows.set(pixels.subarray(row * width * 4, (row + 1) * width * 4), row * (width * 4 + 1) + 1);
  const chunk = (type: string, data: Buffer) => {
    const body = Buffer.concat([Buffer.from(type, "latin1"), data]);
    const size = Buffer.alloc(4);
    const check = Buffer.alloc(4);
    size.writeUInt32BE(data.length);
    check.writeUInt32BE(crc32(body));
    return Buffer.concat([size, body, check]);
  };
  const header = Buffer.alloc(13);
  header.writeUInt32BE(width, 0);
  header.writeUInt32BE(height, 4);
  header.set([8, 6, 0, 0, 0], 8);
  const png = Buffer.concat([Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]), chunk("IHDR", header), chunk("IDAT", deflateSync(rows)), chunk("IEND", Buffer.alloc(0))]);
  return `data:image/png;base64,${png.toString("base64")}`;
}

/** A shared gradient's image: the gradient, with the site's name on a plate that reads on any color. */
export async function renderGradientCard(gradient: Gradient) {
  // Half size: a gradient has no detail to lose, and it is a quarter of the work.
  const [width, height] = [IMAGE.width / 2, IMAGE.height / 2];
  const background = gradient.backgroundColor === THEME_BACKGROUND ? INK : gradient.backgroundColor;
  const src = pngSrc(rasterize(gradient, background, width, height), width, height);
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", alignItems: "flex-end", padding: 48, fontFamily: "Geist" }}>
        <img src={src} width={IMAGE.width} height={IMAGE.height} alt="" style={{ position: "absolute", left: 0, top: 0 }} />
        <div style={{ display: "flex", alignItems: "center", gap: 16, padding: "18px 28px 18px 22px", borderRadius: 20, background: INK }}>
          <img src={markSrc(42)} width={42} height={42} alt="" />
          <span style={{ fontSize: 32, fontWeight: 600, letterSpacing: -1.2, color: PAPER }}>Gradient generator</span>
          <span style={{ fontSize: 26, color: MUTED }}>perceptionui.dev</span>
        </div>
      </div>
    ),
    // The address holds the whole gradient, so its image never changes.
    { ...IMAGE, fonts: await loadFonts(), headers: { "Cache-Control": "public, max-age=31536000, immutable" } },
  );
}
