/** Wheel events closer together than this, in milliseconds, belong to one gesture. */
const PAUSE = 200;
/** A wheel that reports lines instead of pixels moves about this far for each. */
const LINE = 16;
/** A bigger step than this comes from a mouse wheel's click, so it's smoothed. A trackpad's are small and already smooth. */
const CLICK = 50;

/**
 * Lets an up and down wheel or trackpad scroll a sideways row. A gesture belongs to whatever it started on:
 * scrolling the page past the row never catches on it, and reaching the row's end doesn't throw the page.
 * Starting again at the end scrolls the page as usual. Returns a cleanup, so it can be a ref.
 */
export function wheelRow(row: HTMLElement) {
  let last = -Infinity;
  let holds = false;
  let to = 0;

  const onRowWheel = (event: WheelEvent) => {
    // Pinching to zoom arrives as a wheel with Ctrl, and a sideways swipe already works.
    if (event.ctrlKey) return;
    if (Math.abs(event.deltaX) >= Math.abs(event.deltaY)) {
      to = row.scrollLeft + event.deltaX;
      return;
    }
    const by = event.deltaY * (event.deltaMode === 1 ? LINE : event.deltaMode === 2 ? row.clientWidth : 1);
    const end = row.scrollWidth - row.clientWidth;
    if (event.timeStamp - last > PAUSE) {
      holds = by > 0 ? row.scrollLeft < end - 1 : row.scrollLeft > 1;
      to = row.scrollLeft;
    }
    if (!holds) return;
    event.preventDefault();
    to = Math.min(end, Math.max(0, to + by));
    const smooth = Math.abs(by) >= CLICK && !matchMedia("(prefers-reduced-motion: reduce)").matches;
    row.scrollTo({ left: to, behavior: smooth ? "smooth" : "instant" });
  };

  // Runs after the row's own, and hears the page being scrolled too.
  const onAnyWheel = (event: WheelEvent) => {
    last = event.timeStamp;
    if (!row.contains(event.target as Node)) holds = false;
  };

  row.addEventListener("wheel", onRowWheel, { passive: false });
  window.addEventListener("wheel", onAnyWheel, { passive: true });
  return () => {
    row.removeEventListener("wheel", onRowWheel);
    window.removeEventListener("wheel", onAnyWheel);
  };
}
