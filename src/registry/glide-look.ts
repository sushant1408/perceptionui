/**
 * Glide: how Accordion and Collapsible panels open and close (decided in the Batch 2 prototype round).
 * Both files write these classes out so each still works when copied alone; both files' tests check
 * every entry, so a class that drifts in one file fails there.
 */

/** On the panel (the part Base UI marks with data-starting-style and data-ending-style). */
export const glidePanelClasses = [
  "group/glide",
  // Must stay a scroll container: with overflow: clip, Base UI measures the content mid-rise and the
  // height snaps 4px at the end. The panel reaches 4px past each side with 4px of padding instead,
  // so content stays put and a focused child's 2px glow lands inside the panel, not on the clip.
  "overflow-hidden",
  "-mx-1",
  "px-1",
  "transition-[height]",
  "duration-300",
  "ease-[cubic-bezier(0.32,0.72,0,1)]",
  "data-starting-style:h-0",
  "data-ending-style:h-0",
  "motion-reduce:transition-none",
] as const;

/** On the inner content: fades in and rises 4px behind the height, and leaves first on close. */
export const glideContentClasses = [
  "transition-[opacity,translate]",
  "ease-[cubic-bezier(0.32,0.72,0,1)]",
  "[transition-duration:180ms,240ms]",
  "[transition-delay:75ms,30ms]",
  "group-data-starting-style/glide:opacity-0",
  "group-data-ending-style/glide:opacity-0",
  "motion-safe:group-data-starting-style/glide:-translate-y-1",
  "motion-safe:group-data-ending-style/glide:-translate-y-1",
  "group-data-ending-style/glide:[transition-duration:120ms]",
  "group-data-ending-style/glide:[transition-delay:0ms]",
  "motion-reduce:[transition-duration:150ms]",
  "motion-reduce:[transition-delay:0ms]",
] as const;

/** On a chevron that turns with the panel. */
export const glideChevronClasses = [
  "transition-[rotate]",
  "duration-300",
  "ease-[cubic-bezier(0.32,0.72,0,1)]",
  "motion-reduce:transition-none",
] as const;
