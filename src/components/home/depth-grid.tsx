"use client";

import { useEffect, useRef } from "react";
import { DEPTH_GRID, ease, lift, separation } from "./depth-grid-math";

const { cell, tile, radius, reach } = DEPTH_GRID;
/** Front layer opacity at rest and at full lift; the accent back layer goes from hidden to this. */
const FRONT_REST = 0.12;
const FRONT_PEAK = 0.55;
const BACK_PEAK = 0.95;

/**
 * A faint field of the logo's two-layer tile behind the hero. Near a mouse pointer the tiles pull
 * apart into the logo, accent layer up and right. It listens on its parent, takes no clicks, and
 * stays still for touch and reduced motion.
 */
export function DepthGrid() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const host = canvas?.parentElement?.parentElement;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !host || !ctx) return;

    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let width = 0;
    let height = 0;
    let cols = 0;
    let rows = 0;
    let current = new Float32Array(0);
    let pointer: { x: number; y: number } | null = null;
    let frame = 0;
    let colors = { front: "", back: "" };

    const readColors = () => {
      const style = getComputedStyle(host);
      colors = {
        front: style.getPropertyValue("--muted-foreground").trim() || "gray",
        back: style.getPropertyValue("--logo-back").trim() || "gray",
      };
    };

    const resize = () => {
      const box = host.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = box.width;
      height = box.height;
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      cols = Math.ceil(width / cell) + 1;
      rows = Math.ceil(height / cell) + 1;
      current = new Float32Array(cols * rows);
    };

    const square = (x: number, y: number) => {
      ctx.beginPath();
      ctx.roundRect(x - tile / 2, y - tile / 2, tile, tile, radius);
      ctx.fill();
    };

    const draw = () => {
      ctx.clearRect(0, 0, width, height);
      // Centre the field so its margins match on both sides.
      const offsetX = (width - (cols - 1) * cell) / 2;
      const offsetY = (height - (rows - 1) * cell) / 2;
      for (let row = 0; row < rows; row++) {
        for (let col = 0; col < cols; col++) {
          const amount = current[row * cols + col];
          const x = offsetX + col * cell;
          const y = offsetY + row * cell;
          const half = separation(amount) / 2;
          if (amount > 0) {
            ctx.globalAlpha = amount * BACK_PEAK;
            ctx.fillStyle = colors.back;
            square(x + half, y - half);
          }
          ctx.globalAlpha = FRONT_REST + (FRONT_PEAK - FRONT_REST) * amount;
          ctx.fillStyle = colors.front;
          square(x - half, y + half);
        }
      }
      ctx.globalAlpha = 1;
    };

    // One frame: every tile eases toward the lift the pointer gives it; stops once nothing moves.
    const step = () => {
      frame = 0;
      const box = host.getBoundingClientRect();
      const offsetX = (width - (cols - 1) * cell) / 2;
      const offsetY = (height - (rows - 1) * cell) / 2;
      let moving = false;
      for (let row = 0; row < rows; row++) {
        for (let col = 0; col < cols; col++) {
          const i = row * cols + col;
          let target = 0;
          if (pointer) {
            const dx = offsetX + col * cell - (pointer.x - box.left);
            const dy = offsetY + row * cell - (pointer.y - box.top);
            const distance = Math.hypot(dx, dy);
            if (distance < reach * 3) target = lift(distance);
          }
          const next = ease(current[i], target);
          if (next !== target) moving = true;
          current[i] = next;
        }
      }
      draw();
      if (moving) frame = requestAnimationFrame(step);
    };

    const wake = () => {
      if (!frame) frame = requestAnimationFrame(step);
    };

    const move = (event: Event) => {
      const { pointerType, clientX, clientY } = event as PointerEvent;
      if (pointerType === "touch") return;
      pointer = { x: clientX, y: clientY };
      wake();
    };
    const leave = () => {
      pointer = null;
      wake();
    };

    readColors();
    resize();
    draw();

    // Redraw when the theme or the accent changes, so the reveal carries the grid with it.
    const recolor = new MutationObserver(() => {
      readColors();
      draw();
    });
    recolor.observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme", "class", "style"] });
    recolor.observe(document.head, { childList: true, subtree: true, characterData: true });
    const sizes = new ResizeObserver(() => {
      resize();
      draw();
    });
    sizes.observe(host);

    if (!still) {
      host.addEventListener("pointermove", move);
      host.addEventListener("pointerleave", leave);
    }
    return () => {
      cancelAnimationFrame(frame);
      recolor.disconnect();
      sizes.disconnect();
      host.removeEventListener("pointermove", move);
      host.removeEventListener("pointerleave", leave);
    };
  }, []);

  return (
    <div
      data-slot="depth-grid"
      className="pointer-events-none absolute inset-0 -z-10 select-none [mask-image:radial-gradient(ellipse_80%_70%_at_50%_40%,black_30%,transparent_100%)]"
    >
      <canvas ref={canvasRef} aria-hidden="true" className="size-full" />
    </div>
  );
}
