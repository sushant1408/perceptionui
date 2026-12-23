/**
 * What a background follows: the pointer while it's over `el`, and otherwise, with `wander`, a slow
 * path of its own, so a phone or a page nobody has moved a mouse on yet isn't blank. `g` holds the
 * eased position, the one before it, the velocity in pixels a second, whether the pointer is
 * `present`, and whether there is anything to follow at all (`active`).
 */
export function createGuide(el: Element) {
  const g = { x: 0, y: 0, px: 0, py: 0, vx: 0, vy: 0, present: false, active: false };
  let over = false;
  let atX = 0;
  let atY = 0;
  let clock = 0;
  let placed = false;
  const move = (e: PointerEvent) => {
    const r = el.getBoundingClientRect();
    atX = e.clientX - r.left;
    atY = e.clientY - r.top;
    over = atX >= 0 && atY >= 0 && atX <= r.width && atY <= r.height;
  };
  const leave = () => {
    over = false;
  };
  // A finger is only there while it's down. A scroll that takes the touch over cancels it.
  const lift = (e: PointerEvent) => {
    if (e.pointerType === "touch") over = false;
  };
  window.addEventListener("pointermove", move);
  window.addEventListener("pointerdown", move);
  document.addEventListener("pointerleave", leave);
  window.addEventListener("pointerup", lift);
  window.addEventListener("pointercancel", lift);
  return {
    g,
    /** Moves on by `real` seconds. `rate` is how tightly it follows the pointer; `wander` how fast it wanders, 0 for not at all. */
    step(real: number, width: number, height: number, { wander, rate, interactive }: { wander: number; rate: number; interactive: boolean }) {
      clock += real * wander;
      g.present = interactive && over;
      g.active = g.present || wander > 0;
      if (!g.active) {
        placed = false;
        g.vx = g.vy = 0;
        return;
      }
      const toX = g.present ? atX : width * (0.54 + 0.36 * Math.sin(clock * 0.61 + 0.4) + 0.08 * Math.sin(clock * 1.9));
      const toY = g.present ? atY : height * (0.5 + 0.3 * Math.sin(clock * 0.97 + 1.1) + 0.1 * Math.cos(clock * 2.3));
      if (!placed) {
        g.x = toX;
        g.y = toY;
        placed = true;
      }
      g.px = g.x;
      g.py = g.y;
      if (real === 0) return;
      const k = 1 - Math.exp(-real * (g.present ? rate : 5));
      g.x += (toX - g.x) * k;
      g.y += (toY - g.y) * k;
      const s = 1 - Math.exp(-real * 18);
      g.vx += ((g.x - g.px) / real - g.vx) * s;
      g.vy += ((g.y - g.py) / real - g.vy) * s;
    },
    /** Back to the start of its path, so a still picture comes out the same every time. */
    reset() {
      clock = 0;
      placed = false;
      g.vx = g.vy = 0;
    },
    dispose() {
      window.removeEventListener("pointermove", move);
      window.removeEventListener("pointerdown", move);
      document.removeEventListener("pointerleave", leave);
      window.removeEventListener("pointerup", lift);
      window.removeEventListener("pointercancel", lift);
    },
  };
}
