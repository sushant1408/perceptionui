import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { logoSvg } from "@/components/brand/logo-geometry";

export const INK = "#0e0f0c";
export const PAPER = "#f1f3ef";
export const MUTED = "#a3a59f";
export const ACID = "#bcf610";
const MARK_FRONT = "#71726e";

// Copies of Geist (SIL OFL, see fonts/LICENSE.txt) kept in the repo: the deploy traces files read
// from here as they are, while a read through pnpm's symlinked package folder is lost.
const font = (file: string) => readFile(join(process.cwd(), "src/components/og/fonts", file));

/** Geist SemiBold and Regular, and Geist Mono for the address. The renderer needs TTF or OTF. */
export async function loadFonts() {
  const [semibold, regular, mono] = await Promise.all([
    font("Geist-SemiBold.ttf"),
    font("Geist-Regular.ttf"),
    font("GeistMono-Regular.ttf"),
  ]);
  return [
    { name: "Geist", data: semibold, weight: 600 as const, style: "normal" as const },
    { name: "Geist", data: regular, weight: 400 as const, style: "normal" as const },
    { name: "Geist Mono", data: mono, weight: 400 as const, style: "normal" as const },
  ];
}

/** The logo as an image source, gray front layer over the Acid one. */
export function markSrc(px: number): string {
  return `data:image/svg+xml;base64,${Buffer.from(logoSvg({ front: MARK_FRONT, back: ACID }, px)).toString("base64")}`;
}

export type Shot = { src: string; width: number; height: number };

/** A component's screenshot from ./shots (captured at 2x), or null when it has none yet. */
export async function loadShot(name: string): Promise<Shot | null> {
  if (!/^[a-z0-9-]+$/.test(name)) return null;
  try {
    const data = await readFile(join(process.cwd(), "src/components/og/shots", `${name}.png`));
    return { src: `data:image/png;base64,${data.toString("base64")}`, width: data.readUInt32BE(16), height: data.readUInt32BE(20) };
  } catch {
    return null;
  }
}
