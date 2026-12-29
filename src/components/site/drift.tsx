"use client";

import { type ReactNode, useEffect, useRef, useSyncExternalStore } from "react";
import { cn } from "@/registry/perception/lib/utils";

/** The pace, in pixels a second, every piece settles back to. */
const CRUISE = 46;
/** The fastest a piece can be thrown. */
const THROW = 1600;

type Body = { el: HTMLElement; r: number; x: number; y: number; vx: number; vy: number; turn: number; spin: number; held: boolean };

const never = () => () => {};
/** The address the visitor asked for. The server renders this page once for every missing address, so only the browser knows it. */
const useAddress = () =>
  useSyncExternalStore(
    never,
    () => location.pathname,
    () => "",
  );

/** The address as the visitor typed it, with the last part, the one most likely wrong, marked. */
export function Address({ className }: { className?: string }) {
  const path = useAddress();
  const at = path.lastIndexOf("/") + 1;
  return (
    <p className={cn("min-h-5 font-mono text-sm break-all text-muted-foreground", className)}>
      <span className="sr-only">You asked for </span>
      {path.slice(0, at)}
      <span className="text-foreground">{path.slice(at)}</span>
    </p>
  );
}

/**
 * The 404 page's scene: the numerals and the last parts of the address, weightless behind the message. They never
 * stop, they bounce off the page's edges and each other, and each can be picked up and thrown.
 */
export function Drift({ children }: { children: ReactNode }) {
  const stage = useRef<HTMLDivElement>(null);
  const path = useAddress();
  const pieces = path.split("/").filter(Boolean).slice(-3);

  useEffect(() => {
    const root = stage.current;
    if (!root || !path) return;
    const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const reach = (el: HTMLElement) => (el.dataset.body === "big" ? Math.min(el.offsetWidth, el.offsetHeight) * 0.42 : (el.offsetWidth + el.offsetHeight) / 4);
    let [W, H, raf, last, seen] = [root.clientWidth, root.clientHeight, 0, 0, true];
    const bodies: Body[] = [...root.querySelectorAll<HTMLElement>("[data-body]")].map((el, i) => {
      const big = el.dataset.body === "big";
      const heading = Math.random() * Math.PI * 2;
      const pace = still ? 0 : CRUISE * (0.8 + Math.random() * 0.6);
      return {
        el,
        r: reach(el),
        x: W * (big ? 0.2 + 0.3 * i : 0.15 + Math.random() * 0.7),
        y: H * (big ? 0.32 + (i % 2) * 0.3 : 0.15 + Math.random() * 0.7),
        vx: Math.cos(heading) * pace,
        vy: Math.sin(heading) * pace,
        turn: big ? (i - 1) * 9 : (Math.random() - 0.5) * 30,
        spin: still ? 0 : (Math.random() - 0.5) * (big ? 10 : 26),
        held: false,
      };
    });

    const draw = () => {
      for (const b of bodies) b.el.style.transform = `translate3d(${b.x - b.el.offsetWidth / 2}px, ${b.y - b.el.offsetHeight / 2}px, 0) rotate(${b.turn}deg)`;
    };
    /** Keeps a piece on the page, turning it back at an edge. */
    const contain = (b: Body) => {
      if (b.held) return;
      if (b.x < b.r) [b.x, b.vx] = [b.r, Math.abs(b.vx)];
      if (b.x > W - b.r) [b.x, b.vx] = [W - b.r, -Math.abs(b.vx)];
      if (b.y < b.r) [b.y, b.vy] = [b.r, Math.abs(b.vy)];
      if (b.y > H - b.r) [b.y, b.vy] = [H - b.r, -Math.abs(b.vy)];
    };
    /** Moves overlapping pieces apart, the lighter one further, and with `bounce` trades their speed. A held piece doesn't give. */
    const part = (bounce: boolean) => {
      for (let i = 0; i < bodies.length; i++) {
        for (let j = i + 1; j < bodies.length; j++) {
          const [p, q] = [bodies[i], bodies[j]];
          const [dx, dy] = [q.x - p.x, q.y - p.y];
          const far = Math.hypot(dx, dy);
          const overlap = p.r + q.r - far;
          const [wp, wq] = [p.held ? 0 : 1 / (p.r * p.r), q.held ? 0 : 1 / (q.r * q.r)];
          if (overlap <= 0 || wp + wq === 0) continue;
          // Two pieces on the very same spot have no direction between them: send them sideways.
          const [nx, ny] = far > 0.001 ? [dx / far, dy / far] : [1, 0];
          p.x -= (nx * overlap * wp) / (wp + wq);
          p.y -= (ny * overlap * wp) / (wp + wq);
          q.x += (nx * overlap * wq) / (wp + wq);
          q.y += (ny * overlap * wq) / (wp + wq);
          const closing = (q.vx - p.vx) * nx + (q.vy - p.vy) * ny;
          if (!bounce || closing >= 0) continue;
          const kick = (-2 * closing) / (wp + wq);
          p.vx -= kick * wp * nx;
          p.vy -= kick * wp * ny;
          q.vx += kick * wq * nx;
          q.vy += kick * wq * ny;
        }
      }
    };
    const settle = () => {
      for (let pass = 0; pass < 24; pass++) {
        part(false);
        bodies.forEach(contain);
      }
      draw();
    };
    const tick = (now: number) => {
      const dt = Math.min(0.04, last ? (now - last) / 1000 : 0.016);
      last = now;
      for (const b of bodies) {
        if (b.held) continue;
        const speed = Math.hypot(b.vx, b.vy);
        // A throw decays back to the cruising pace, and nothing is left standing.
        const pull = speed > CRUISE * 1.5 ? Math.exp(-1.2 * dt) : speed < CRUISE * 0.6 ? 1 + dt : 1;
        b.vx = speed < 1 ? CRUISE * 0.3 : b.vx * pull;
        b.vy *= pull;
        b.x += b.vx * dt;
        b.y += b.vy * dt;
        b.turn += b.spin * dt;
        contain(b);
      }
      part(true);
      draw();
      raf = requestAnimationFrame(tick);
    };
    const play = () => {
      cancelAnimationFrame(raf);
      last = 0;
      if (!still && seen) raf = requestAnimationFrame(tick);
    };

    let grip: { body: Body; dx: number; dy: number; at: number } | null = null;
    const local = (e: PointerEvent) => {
      const box = root.getBoundingClientRect();
      return [e.clientX - box.left, e.clientY - box.top];
    };
    const down = (e: PointerEvent) => {
      const body = bodies.find((b) => b.el === (e.target as Element).closest("[data-body]"));
      if (!body) return;
      const [mx, my] = local(e);
      grip = { body, dx: mx - body.x, dy: my - body.y, at: e.timeStamp };
      [body.held, body.vx, body.vy] = [true, 0, 0];
      body.el.setPointerCapture(e.pointerId);
    };
    const move = (e: PointerEvent) => {
      if (!grip) return;
      const [mx, my] = local(e);
      const { body } = grip;
      const [nx, ny] = [mx - grip.dx, my - grip.dy];
      const dt = Math.max(0.008, (e.timeStamp - grip.at) / 1000);
      body.vx = body.vx * 0.5 + ((nx - body.x) / dt) * 0.5;
      body.vy = body.vy * 0.5 + ((ny - body.y) / dt) * 0.5;
      [body.x, body.y, grip.at] = [nx, ny, e.timeStamp];
      // The hand is followed at once, not a frame later.
      if (still) settle();
      else draw();
    };
    const up = (e: PointerEvent) => {
      if (!grip) return;
      const { body, at } = grip;
      grip = null;
      body.held = false;
      // A piece held in place before it was let go is put down, not thrown.
      const thrown = !still && e.timeStamp - at < 80;
      const speed = Math.hypot(body.vx, body.vy);
      const cap = thrown ? Math.min(1, THROW / (speed || 1)) : 0;
      [body.vx, body.vy] = [body.vx * cap, body.vy * cap];
      if (thrown) body.spin = Math.max(-90, Math.min(90, body.vx * 0.12));
      if (still) settle();
    };
    root.addEventListener("pointerdown", down);
    root.addEventListener("pointermove", move);
    root.addEventListener("pointerup", up);
    root.addEventListener("pointercancel", up);

    const size = new ResizeObserver(() => {
      [W, H] = [root.clientWidth, root.clientHeight];
      for (const b of bodies) b.r = reach(b.el);
      if (still) settle();
    });
    size.observe(root);
    const view = new IntersectionObserver(([entry]) => {
      seen = entry.isIntersecting;
      play();
    });
    view.observe(root);
    settle();
    for (const b of bodies) b.el.style.opacity = "1";
    return () => {
      cancelAnimationFrame(raf);
      size.disconnect();
      view.disconnect();
      root.removeEventListener("pointerdown", down);
      root.removeEventListener("pointermove", move);
      root.removeEventListener("pointerup", up);
      root.removeEventListener("pointercancel", up);
    };
  }, [path]);

  const body = "absolute top-0 left-0 cursor-grab touch-pan-y opacity-0 transition-opacity duration-500 ease-out will-change-transform select-none active:cursor-grabbing";
  return (
    <main className="relative isolate flex min-h-svh items-center justify-center overflow-hidden px-6 pt-32 pb-24">
      <div ref={stage} aria-hidden data-drift className="absolute inset-0 -z-10">
        {["4", "0", "4"].map((numeral, i) => (
          <span key={i} data-body="big" className={cn(body, "text-[clamp(11rem,30vw,25rem)] leading-[0.8] font-semibold", i === 1 && "text-brand")}>
            {numeral}
          </span>
        ))}
        {pieces.map((piece, i) => (
          <span key={i} data-body="small" className={cn(body, "max-w-56 truncate rounded-md border bg-card px-2.5 py-1 font-mono text-sm text-muted-foreground")}>
            /{piece}
          </span>
        ))}
      </div>
      {children}
    </main>
  );
}
