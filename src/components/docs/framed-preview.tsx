import { framedExamples } from "./framed-examples";

/**
 * An example running as its own page, in a frame. It loads as it scrolls near, so a page of frames
 * doesn't open them all at once, and it fills the preview's width at the height the list gives it.
 */
export function FramedPreview({ name }: { name: string }) {
  const height = framedExamples[name];
  if (!height) throw new Error(`"${name}" is not in framedExamples.`);
  return (
    <iframe
      src={`/preview/${name}`}
      title={`${name} example`}
      loading="lazy"
      style={{ height }}
      className="block w-full rounded-[inherit] border-0 bg-background"
    />
  );
}
