/** The pointer over an element, in its coordinates, eased toward where it is, with a presence that fades when it leaves the window. */
export function trackPointer(el: Element) {
  const p = { x: -9999, y: -9999, sx: -9999, sy: -9999, on: 0, present: false };
  const move = (e: PointerEvent) => {
    const r = el.getBoundingClientRect();
    p.x = e.clientX - r.left;
    p.y = e.clientY - r.top;
    if (p.sx < -999) {
      p.sx = p.x;
      p.sy = p.y;
    }
    p.present = true;
  };
  const leave = () => {
    p.present = false;
  };
  window.addEventListener("pointermove", move);
  document.addEventListener("pointerleave", leave);
  return {
    p,
    /** Eases the smoothed position and presence over `dt` seconds; a `dt` of 0 snaps. */
    ease(dt: number, rate = 10) {
      const k = dt === 0 ? 1 : 1 - Math.exp(-dt * rate);
      p.on += ((p.present ? 1 : 0) - p.on) * k;
      if (p.present) {
        p.sx += (p.x - p.sx) * k;
        p.sy += (p.y - p.sy) * k;
      }
    },
    /** The smoothed position kept inside a box this size, for what leans toward the pointer: it listens to the whole window. */
    within(width: number, height: number) {
      return { x: Math.min(width, Math.max(0, p.sx)), y: Math.min(height, Math.max(0, p.sy)) };
    },
    dispose() {
      window.removeEventListener("pointermove", move);
      document.removeEventListener("pointerleave", leave);
    },
  };
}
