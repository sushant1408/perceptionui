import type { Gradient } from "@/lib/gradient/model";
import { rasterize } from "@/lib/gradient/raster";
import { NOISE } from "@/registry/perception/backgrounds/kit/static-layer";

const WIDTH = 2560;
const HEIGHT = 1440;
/** The image is twice the size it is meant to be seen at, so it stays sharp on a dense screen. */
const DENSITY = 2;

/** Draws the gradient with its grain and saves it as an image. */
export async function downloadPng(gradient: Gradient, background: string) {
  const canvas = document.createElement("canvas");
  canvas.width = WIDTH;
  canvas.height = HEIGHT;
  const context = canvas.getContext("2d");
  if (!context) throw new Error("No canvas to draw on");
  context.putImageData(new ImageData(rasterize(gradient, background, WIDTH, HEIGHT), WIDTH, HEIGHT), 0, 0);

  if (gradient.grain > 0) {
    const noise = new Image();
    noise.src = NOISE.slice(5, -2);
    await noise.decode();
    const tile = document.createElement("canvas");
    tile.width = tile.height = 256 * gradient.grainSize * DENSITY;
    tile.getContext("2d")!.drawImage(noise, 0, 0, tile.width, tile.height);
    context.globalCompositeOperation = "overlay";
    context.globalAlpha = gradient.grain;
    context.fillStyle = context.createPattern(tile, "repeat")!;
    context.fillRect(0, 0, WIDTH, HEIGHT);
  }

  const blob = await new Promise<Blob | null>((done) => canvas.toBlob(done, "image/png"));
  if (!blob) throw new Error("The image came out empty");
  const link = document.createElement("a");
  link.href = URL.createObjectURL(blob);
  link.download = `gradient-${gradient.pools.map((pool) => pool.color.slice(1)).join("-")}.png`;
  link.click();
  // Safari reads the address after the click returns.
  setTimeout(() => URL.revokeObjectURL(link.href), 10_000);
}
