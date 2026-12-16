/* eslint-disable @next/next/no-img-element -- the image renderer draws plain img elements */
import { cacheLife } from "next/cache";
import { ImageResponse } from "next/og";
import { IMAGE } from "@/lib/share";
import { ACID, INK, loadFonts, loadShot, markSrc, MUTED, PAPER, type Shot } from "./assets";
import { titleSize, type CardData } from "./card-data";

const HOME_LINE = "Components that refuse to be boring.";

/**
 * Text laid out a word at a time with an even gap: the image renderer spaces some word pairs
 * wider than others when it sets a run of text itself.
 */
function Words({
  text,
  size,
  color,
  maxWidth,
  weight = 400,
  lineHeight = 1.3,
  tracking = 0,
  accentLast = false,
}: {
  text: string;
  size: number;
  color: string;
  maxWidth?: number;
  weight?: 400 | 600;
  lineHeight?: number;
  tracking?: number;
  accentLast?: boolean;
}) {
  const words = text.split(/\s+/);
  return (
    <div
      style={{
        display: "flex",
        flexWrap: "wrap",
        ...(maxWidth ? { maxWidth } : {}),
        fontSize: size,
        fontWeight: weight,
        color,
        lineHeight,
        columnGap: size * (tracking ? 0.22 : 0.26),
      }}
    >
      {words.map((word, i) => (
        <span key={i} style={{ letterSpacing: size * tracking, ...(accentLast && i === words.length - 1 ? { color: ACID } : {}) }}>
          {word}
        </span>
      ))}
    </div>
  );
}

/** The page title in Geist SemiBold, tracked in; on the home card, the tagline with "boring." in Acid. */
function Title({ card, size, maxWidth }: { card: CardData; size: number; maxWidth?: number }) {
  return (
    <Words
      text={card.home ? HOME_LINE : card.title}
      size={size}
      weight={600}
      color={PAPER}
      lineHeight={1}
      tracking={-0.04}
      accentLast={card.home}
      maxWidth={maxWidth}
    />
  );
}

function Wordmark({ size }: { size: number }) {
  return (
    <div style={{ display: "flex", alignItems: "center", gap: size * 0.4 }}>
      <img src={markSrc(size * 1.4)} width={size * 1.4} height={size * 1.4} alt="" />
      <span style={{ fontSize: size, fontWeight: 600, letterSpacing: -size * 0.045, color: PAPER }}>perceptionui</span>
    </div>
  );
}

/** Pages with no component: the wordmark, a large title, the description and the address. */
function Plain({ card }: { card: CardData }) {
  return (
    <div
      style={{
        width: "100%",
        height: "100%",
        display: "flex",
        flexDirection: "column",
        justifyContent: "space-between",
        padding: 72,
        background: INK,
        fontFamily: "Geist",
      }}
    >
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
        <Wordmark size={34} />
        {card.section && (
          <span style={{ fontFamily: "Geist Mono", fontSize: 24, color: MUTED, textTransform: "uppercase", letterSpacing: 2 }}>
            {card.section}
          </span>
        )}
      </div>
      <div style={{ display: "flex", flexDirection: "column", gap: 22 }}>
        <Title card={card} size={card.home ? 92 : 112} />
        {card.description && <Words text={card.description} size={34} color={MUTED} maxWidth={960} />}
      </div>
      <div style={{ display: "flex", alignItems: "center", gap: 14, fontFamily: "Geist Mono", fontSize: 22, color: MUTED }}>
        <div style={{ width: 10, height: 10, borderRadius: 2, background: ACID }} />
        {card.address}
      </div>
    </div>
  );
}

/** Scales a 2x screenshot to fit a box, up to 1.6 times its natural size. */
function fit(shot: Shot, box: { width: number; height: number }) {
  const scale = Math.min(box.width / shot.width, box.height / shot.height, 0.8);
  return { width: Math.round(shot.width * scale), height: Math.round(shot.height * scale) };
}

/** The Bleed text column's width inside its padding: 640 wide, 72 a side. */
const COLUMN = 496;

/** Component pages: the component large on the right, running off the edge, fading in behind the text. */
function Bleed({ card, shot }: { card: CardData; shot: Shot }) {
  const size = fit(shot, { width: 760, height: 560 });
  return (
    <div style={{ width: "100%", height: "100%", display: "flex", position: "relative", background: INK, fontFamily: "Geist", overflow: "hidden" }}>
      <img src={shot.src} width={size.width} height={size.height} alt="" style={{ position: "absolute", left: 560, top: (IMAGE.height - size.height) / 2 }} />
      <div
        style={{
          position: "absolute",
          left: 0,
          top: 0,
          width: 760,
          height: IMAGE.height,
          display: "flex",
          backgroundImage: `linear-gradient(to right, ${INK} 0%, ${INK} 70%, rgba(14, 15, 12, 0) 100%)`,
        }}
      />
      <div
        style={{
          position: "absolute",
          left: 0,
          top: 0,
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: 72,
          width: 640,
          height: IMAGE.height,
        }}
      >
        <Wordmark size={30} />
        <div style={{ display: "flex", flexDirection: "column", gap: 18 }}>
          {card.section && <span style={{ fontSize: 24, color: ACID }}>{card.section}</span>}
          <Title card={card} size={titleSize(card.title, { max: 96, width: COLUMN })} maxWidth={COLUMN} />
          {card.description && <Words text={card.description} size={28} color={MUTED} maxWidth={COLUMN} />}
        </div>
      </div>
    </div>
  );
}

/**
 * One share image as PNG bytes: Bleed when the card has a screenshot on disk, Plain otherwise.
 * Cached, so every image is drawn once at build time instead of on each request.
 */
async function renderPng(card: CardData): Promise<Uint8Array> {
  "use cache";
  cacheLife("max");
  const [fonts, shot] = await Promise.all([loadFonts(), card.shot ? loadShot(card.shot) : null]);
  const image = new ImageResponse(shot ? <Bleed card={card} shot={shot} /> : <Plain card={card} />, { ...IMAGE, fonts });
  return new Uint8Array(await image.arrayBuffer());
}

/** One share image, as a PNG response. */
export async function renderCard(card: CardData): Promise<Response> {
  const png = await renderPng(card);
  return new Response(png as BodyInit, { headers: { "Content-Type": "image/png" } });
}
