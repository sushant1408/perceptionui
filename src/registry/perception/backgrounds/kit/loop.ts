/**
 * Calls `frame(t, dt, real, still)` every animation frame while `el` is on screen and the tab is visible. `t` and
 * `dt` are scaled by `speed()`; `real` is the unscaled frame time, for what answers the pointer, which
 * shouldn't slow down with the animation. A frame never advances more than 50ms, so a long pause doesn't jump.
 * A resize draws straight away: setting a canvas's size clears it, and the browser paints before the
 * next animation frame. Returns `stop`, and `redraw` for a still frame to show new props. Calls
 * `resize` when the element's box changes and `theme` when the page's theme changes. With reduced
 * motion it draws one still frame, and again only on resize, theme change or `redraw()`; `still` marks
 * those, since no later frame will finish what they start.
 */
export function runLoop(el: HTMLElement, hooks: { speed: () => number; resize(): void; theme(): void; frame(t: number, dt: number, real: number, still: boolean): void }) {
  let raf = 0;
  let last = 0;
  let t = 0;
  let onScreen = true;
  const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
  const tick = (now: number) => {
    const real = Math.min(0.05, Math.max(0, (now - last) / 1000));
    const dt = real * hooks.speed();
    last = now;
    t += dt;
    hooks.frame(t, dt, real, motion.matches);
    raf = !motion.matches && onScreen && !document.hidden ? requestAnimationFrame(tick) : 0;
  };
  const start = () => {
    if (raf) return;
    last = performance.now();
    raf = requestAnimationFrame(tick);
  };
  const redraw = () => (motion.matches ? hooks.frame(t, 0, 0, true) : start());
  const resize = new ResizeObserver(() => {
    hooks.resize();
    hooks.frame(t, 0, 0, motion.matches);
    if (!motion.matches) start();
  });
  const visibility = new IntersectionObserver(([entry]) => {
    onScreen = entry?.isIntersecting ?? true;
    if (onScreen) redraw();
  });
  const theme = new MutationObserver(() => {
    hooks.theme();
    redraw();
  });
  const onTab = () => {
    if (!document.hidden) redraw();
  };
  const onMotion = () => redraw();
  resize.observe(el);
  visibility.observe(el);
  theme.observe(document.documentElement, { attributes: true, attributeFilter: ["class", "style", "data-theme"] });
  document.addEventListener("visibilitychange", onTab);
  motion.addEventListener("change", onMotion);
  hooks.resize();
  hooks.theme();
  redraw();
  const stop = () => {
    cancelAnimationFrame(raf);
    raf = 0;
    resize.disconnect();
    visibility.disconnect();
    theme.disconnect();
    document.removeEventListener("visibilitychange", onTab);
    motion.removeEventListener("change", onMotion);
  };
  return { stop, redraw: () => motion.matches && hooks.frame(t, 0, 0, true) };
}
