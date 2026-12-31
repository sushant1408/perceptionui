"use client";

import { Plus } from "lucide-react";
import { type ComponentProps, type MouseEvent, type KeyboardEvent, type PointerEvent, useEffect, useRef, useState } from "react";
import { toProps } from "@/lib/gradient/code";
import { originOf, pathOf, type Point, pointOfStop, pointOfTurn, type Size, stopAtPoint, turnAtPoint } from "@/lib/gradient/geometry";
import { newPool } from "@/lib/gradient/ideas";
import { clampTo, type Pool, roomyStop } from "@/lib/gradient/model";
import { cn } from "@/registry/perception/lib/utils";
import { Button } from "@/registry/perception/ui/button";
import { GradientBackground } from "@/registry/perception/ui/gradient-background";
import type { EditedPool, GradientEditor } from "./use-gradient-editor";

const ARROWS: Record<string, [number, number]> = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] };

/** Keeps a handle in reach at the edge when what it holds is outside. */
const inReach = (percent: number) => `clamp(22px, ${percent}%, calc(100% - 22px))`;

const handle =
  "absolute z-10 size-6 -translate-1/2 cursor-grab touch-none rounded-full border-2 border-white shadow-[0_0_0_1px_oklch(0_0_0/0.35),0_2px_6px_oklch(0_0_0/0.3)] transition-[scale,opacity] duration-150 ease-out before:absolute before:-inset-2.5 before:rounded-full active:cursor-grabbing motion-reduce:transition-none outline-2 outline-offset-3 outline-transparent focus-visible:outline-white focus-visible:shadow-[0_0_0_1px_oklch(0_0_0/0.35),0_0_0_6px_oklch(0_0_0/0.45)]";
const gripLook =
  "absolute z-10 size-3 -translate-1/2 touch-none rounded-[3px] bg-white shadow-[0_0_0_1px_oklch(0_0_0/0.35),0_1px_4px_oklch(0_0_0/0.3)] before:absolute before:-inset-2 pointer-coarse:size-4 pointer-coarse:before:-inset-3.5";

type Drag = { x: number; y: number; from: EditedPool; kind: string; change: (from: EditedPool, across: number, down: number) => Partial<Pool> };

/** Focuses something in the canvas once a change has drawn it. */
function focusNext(from: Element, selector: string) {
  const canvas = from.closest("[data-slot=gradient-canvas]");
  requestAnimationFrame(() => canvas?.querySelector<HTMLElement>(selector)?.focus());
}

/**
 * The gradient at full size, with handles on what can be moved. A double-click adds a color there. While
 * there are none, one click does.
 */
export function GradientCanvas({ editor, handles, className }: { editor: GradientEditor; handles: boolean; className?: string }) {
  const { gradient, add, selected } = editor;
  const isEmpty = gradient.pools.length === 0;
  const started = useRef(-Infinity);

  const placeAt = (event: MouseEvent<HTMLElement>) => {
    // A handle has its own use for a click.
    if ((event.target as Element).closest("button, [data-grip]")) return;
    const box = event.currentTarget.getBoundingClientRect();
    const point = { x: event.clientX - box.left, y: event.clientY - box.top };
    add(
      newPool(gradient.pools, {
        x: Math.round((point.x / box.width) * 100),
        y: Math.round((point.y / box.height) * 100),
        stop: gradient.type === "mesh" ? roomyStop(gradient.pools) : stopAtPoint(gradient, point, box, 50),
      }),
    );
  };

  return (
    <div
      role="group"
      aria-label="Gradient"
      data-slot="gradient-canvas"
      onClick={(event) => {
        if (!isEmpty) return;
        started.current = event.timeStamp;
        placeAt(event);
      }}
      onDoubleClick={(event) => {
        // Double-clicking an empty canvas places one color, not two.
        if (event.timeStamp - started.current > 600) placeAt(event);
      }}
      className={cn("relative touch-manipulation isolate overflow-hidden rounded-2xl bg-background select-none", isEmpty && "cursor-crosshair", className)}
    >
      <GradientBackground {...toProps(gradient)} />
      {handles && (gradient.type === "mesh" ? selected && <PoolHandles editor={editor} selected={selected} /> : <StopHandles editor={editor} />)}
      {isEmpty && (
        // Beside the line and the center, which are already there to set. A phone has room for only one of the two.
        <div className={cn("pointer-events-none absolute inset-0 z-30 flex flex-col items-center justify-center gap-3 p-5 text-center", gradient.type !== "mesh" && "sm:items-start sm:justify-end sm:text-left")}>
          <Button
            variant="outline"
            data-first
            className="pointer-events-auto"
            onClick={(event) => {
              add(newPool(gradient.pools));
              focusNext(event.currentTarget, "[data-pool]");
            }}
          >
            <Plus aria-hidden data-icon="inline-start" />
            Add your first color
          </Button>
          <p className="max-w-44 text-[13px] text-pretty text-muted-foreground">Or click where you want it. Double-click to add more.</p>
        </div>
      )}
      {/* Over the gradient, so the edge stays crisp on any color. */}
      <div aria-hidden className="pointer-events-none absolute inset-0 rounded-[inherit] shadow-[inset_0_0_0_1px_var(--border)]" />
    </div>
  );
}

/** A handle on every pool: drag one to move it, or its ring to change how far it reaches. */
function PoolHandles({ editor, selected }: { editor: GradientEditor; selected: EditedPool }) {
  const { gradient, select, setPool, remove } = editor;
  const area = useRef<HTMLDivElement>(null);
  const drag = useRef<Drag>(null);
  const drags = useRef(0);
  const [dragging, setDragging] = useState(false);

  const grab = (pool: EditedPool, change: Drag["change"]) => ({
    onPointerDown: (event: PointerEvent<HTMLElement>) => {
      if (event.button !== 0) return;
      event.currentTarget.setPointerCapture(event.pointerId);
      select(pool.id);
      drag.current = { x: event.clientX, y: event.clientY, from: pool, kind: `drag-${++drags.current}`, change };
      setDragging(true);
    },
    onPointerMove: (event: PointerEvent<HTMLElement>) => {
      const held = drag.current;
      if (!held || !area.current) return;
      const box = area.current.getBoundingClientRect();
      const across = ((event.clientX - held.x) / box.width) * 100;
      const down = ((event.clientY - held.y) / box.height) * 100;
      if (across === 0 && down === 0) return;
      setPool(held.from.id, held.change(held.from, across, down), held.kind);
    },
    onLostPointerCapture: () => {
      drag.current = null;
      setDragging(false);
    },
  });

  const onKeyDown = (event: KeyboardEvent, pool: EditedPool) => {
    const arrow = ARROWS[event.key];
    if (arrow && !event.metaKey && !event.ctrlKey && !event.altKey) {
      event.preventDefault();
      select(pool.id);
      const by = event.shiftKey ? 10 : 1;
      setPool(pool.id, { x: clampTo("x", pool.x + arrow[0] * by), y: clampTo("y", pool.y + arrow[1] * by) }, `nudge-${pool.id}`);
    }
    if (event.key === "Delete" || event.key === "Backspace") {
      event.preventDefault();
      const next = remove(pool.id);
      if (next === undefined) return focusNext(event.currentTarget, "[data-first]");
      area.current?.querySelector<HTMLElement>(`[data-pool="${gradient.pools.findIndex((item) => item.id === next)}"]`)?.focus();
    }
  };

  // The ring is drawn at half the reach, where a pool has faded to about half. Its grips face the middle, where there is room for them.
  const sideX = selected.x > 50 ? -1 : 1;
  const sideY = selected.y > 50 ? -1 : 1;
  const grips = [
    {
      name: "width",
      cursor: "cursor-ew-resize",
      left: selected.x + (sideX * selected.width) / 2,
      top: selected.y,
      change: (from: EditedPool, across: number) => ({ width: Math.round(clampTo("width", from.width + across * sideX * 2)) }),
    },
    {
      name: "height",
      cursor: "cursor-ns-resize",
      left: selected.x,
      top: selected.y + (sideY * selected.height) / 2,
      change: (from: EditedPool, _: number, down: number) => ({ height: Math.round(clampTo("height", from.height + down * sideY * 2)) }),
    },
  ];

  return (
    <div ref={area} className="absolute inset-0">
      <p id="gradient-handle-help" className="sr-only">
        Arrow keys move this color, ten times as far with Shift. Delete removes it.
      </p>
      <div
        aria-hidden
        className="pointer-events-none absolute -translate-1/2 rounded-[50%] border border-white/90 shadow-[0_0_0_1px_oklch(0_0_0/0.3),inset_0_0_0_1px_oklch(0_0_0/0.3)]"
        style={{ left: `${selected.x}%`, top: `${selected.y}%`, width: `${selected.width}%`, height: `${selected.height}%` }}
      />
      {gradient.pools.map((pool, index) => (
        <button
          key={pool.id}
          type="button"
          data-pool={index}
          aria-label={`Color ${index + 1}, ${pool.x}% across, ${pool.y}% down`}
          aria-describedby="gradient-handle-help"
          aria-pressed={pool.id === selected.id}
          onKeyDown={(event) => onKeyDown(event, pool)}
          onClick={() => select(pool.id)}
          {...grab(pool, (from, across, down) => ({ x: Math.round(clampTo("x", from.x + across)), y: Math.round(clampTo("y", from.y + down)) }))}
          className={cn(handle, pool.id === selected.id ? "z-20 scale-125" : dragging && "opacity-40")}
          style={{ left: inReach(pool.x), top: inReach(pool.y), background: pool.color }}
        />
      ))}
      {/* The sliders do the same for the keyboard, so these stay out of its way. */}
      {grips.map((grip) => (
        <div key={grip.name} aria-hidden data-grip={grip.name} {...grab(selected, grip.change)} className={cn(gripLook, grip.cursor)} style={{ left: inReach(grip.left), top: inReach(grip.top) }} />
      ))}
    </div>
  );
}

const STEPS: Record<string, number> = { ArrowLeft: -1, ArrowDown: -1, ArrowRight: 1, ArrowUp: 1 };

const EDGE = 22;

/** Keeps a handle whole at the edge. One on a line from `origin` slides back along it, so it never leaves the line. */
function within(point: Point, { width, height }: Size, origin = point) {
  const across = point.x - origin.x;
  const down = point.y - origin.y;
  const room = (from: number, by: number, end: number) => (by === 0 ? 1 : ((by > 0 ? end - EDGE : EDGE) - from) / by);
  const share = Math.max(0, Math.min(1, room(origin.x, across, width), room(origin.y, down, height)));
  const hold = (value: number, end: number) => Math.min(end - EDGE, Math.max(EDGE, value));
  return { left: hold(origin.x + across * share, width), top: hold(origin.y + down * share, height) };
}

/** Moves a point out along its line from `origin` until it clears the center's handle, so both can be grabbed. */
function clearOf(point: Point, origin: Point, toward: Point, size: Size) {
  const center = within(origin, size);
  const least = 34 + Math.hypot(center.left - origin.x, center.top - origin.y);
  const length = Math.hypot(toward.x - origin.x, toward.y - origin.y);
  if (Math.hypot(point.x - origin.x, point.y - origin.y) >= least) return point;
  return { x: origin.x + ((toward.x - origin.x) / length) * least, y: origin.y + ((toward.y - origin.y) / length) * least };
}

/** Something that can be dragged from where it sits. `onMove` gets each new place, with the stop it returned last time. */
function Movable({ grip, at, stop = 0, onMove, ...props }: { grip?: boolean; at: Point; stop?: number; onMove: (to: Point, last: number, kind: string) => number | void } & Omit<ComponentProps<"button">, "ref">) {
  const drag = useRef<{ off: Point; last: number; kind: string }>(null);
  const holding = {
    onPointerDown: (event: PointerEvent<HTMLElement>) => {
      if (event.button !== 0) return;
      event.currentTarget.setPointerCapture(event.pointerId);
      // The moment it was taken sets this drag apart from the next one, so each undoes on its own.
      drag.current = { off: { x: at.x - event.clientX, y: at.y - event.clientY }, last: stop, kind: `drag-${event.timeStamp}` };
    },
    onPointerMove: (event: PointerEvent<HTMLElement>) => {
      const held = drag.current;
      if (held) held.last = onMove({ x: event.clientX + held.off.x, y: event.clientY + held.off.y }, held.last, held.kind) ?? held.last;
    },
    onLostPointerCapture: () => {
      drag.current = null;
    },
  };
  // The sliders do what a grip does for the keyboard, so it stays out of its way.
  return grip ? <div aria-hidden className={props.className} style={props.style} {...holding} /> : <button type="button" {...props} {...holding} />;
}

/** The line a linear, radial or conic gradient runs along, with a handle on every stop, one on its center and a grip that turns it. */
function StopHandles({ editor }: { editor: GradientEditor }) {
  const { gradient, selected, select, set, setPool, remove } = editor;
  const area = useRef<HTMLDivElement>(null);
  const [size, setSize] = useState<Size | null>(null);

  // The handles sit where the browser draws the line, which depends on the shape of the area.
  useEffect(() => {
    const observer = new ResizeObserver(([entry]) => setSize({ width: entry.contentRect.width, height: entry.contentRect.height }));
    observer.observe(area.current!);
    return () => observer.disconnect();
  }, []);

  if (!size) return <div ref={area} className="absolute inset-0" />;

  const origin = originOf(gradient, size);
  const turn = pointOfTurn(gradient, size);
  const path = pathOf(gradient, size);

  const onStopKey = (event: KeyboardEvent, pool: EditedPool) => {
    const step = STEPS[event.key];
    if (step && !event.metaKey && !event.ctrlKey && !event.altKey) {
      event.preventDefault();
      select(pool.id);
      setPool(pool.id, { stop: clampTo("stop", pool.stop + step * (event.shiftKey ? 10 : 1)) }, `nudge-${pool.id}`);
    }
    if (event.key === "Delete" || event.key === "Backspace") {
      event.preventDefault();
      const next = remove(pool.id);
      if (next === undefined) return focusNext(event.currentTarget, "[data-first]");
      area.current?.querySelector<HTMLElement>(`[data-pool="${gradient.pools.findIndex((item) => item.id === next)}"]`)?.focus();
    }
  };
  const onCenterKey = (event: KeyboardEvent) => {
    const arrow = ARROWS[event.key];
    if (!arrow || event.metaKey || event.ctrlKey || event.altKey) return;
    event.preventDefault();
    const by = event.shiftKey ? 10 : 1;
    set({ centerX: clampTo("centerX", gradient.centerX + arrow[0] * by), centerY: clampTo("centerY", gradient.centerY + arrow[1] * by) }, "nudge-center");
  };

  return (
    <div ref={area} className={cn("absolute inset-0", gradient.pools.length === 0 && "max-sm:invisible")}>
      <p id="gradient-stop-help" className="sr-only">
        Arrow keys move this color along the gradient, ten times as far with Shift. Delete removes it.
      </p>
      <svg aria-hidden className="pointer-events-none absolute inset-0 size-full fill-none">
        {[
          { className: "stroke-black/35", width: 3 },
          { className: "stroke-white/90", width: 1 },
        ].map((stroke) => (
          <g key={stroke.width} className={stroke.className} strokeWidth={stroke.width}>
            <path d={path} />
            {gradient.type !== "radial" && <path strokeDasharray="3 4" d={`M${origin.x} ${origin.y}L${turn.x} ${turn.y}`} />}
          </g>
        ))}
      </svg>
      {gradient.type !== "linear" && (
        <Movable
          at={origin}
          aria-label={`Center, ${gradient.centerX}% across, ${gradient.centerY}% down`}
          onKeyDown={onCenterKey}
          onMove={(to, _, kind) => set({ centerX: Math.round(clampTo("centerX", (to.x / size.width) * 100)), centerY: Math.round(clampTo("centerY", (to.y / size.height) * 100)) }, kind)}
          className={cn(handle, "size-5 cursor-move bg-black/25 after:absolute after:top-1/2 after:left-1/2 after:size-1 after:-translate-1/2 after:rounded-full after:bg-white")}
          style={within(origin, size)}
        />
      )}
      {gradient.type !== "radial" && (
        <Movable
          grip
          at={turn}
          onMove={(to, _, kind) => set({ angle: turnAtPoint(gradient, to, size) }, kind)}
          className={cn(gripLook, "cursor-grab rounded-full active:cursor-grabbing")}
          style={within(turn, size)}
        />
      )}
      {gradient.pools.map((pool, index) => {
        const point = pointOfStop(gradient, pool.stop, size);
        const shown = gradient.type === "radial" ? clearOf(point, origin, pointOfStop(gradient, 100, size), size) : point;
        return (
          <Movable
            key={pool.id}
            at={point}
            stop={pool.stop}
            data-pool={index}
            aria-label={`Color ${index + 1}, at ${pool.stop}%`}
            aria-describedby="gradient-stop-help"
            aria-pressed={pool.id === selected?.id}
            onKeyDown={(event) => onStopKey(event, pool)}
            onClick={() => select(pool.id)}
            onPointerDownCapture={() => select(pool.id)}
            onMove={(to, last, kind) => {
              const stop = stopAtPoint(gradient, to, size, last);
              setPool(pool.id, { stop }, kind);
              return stop;
            }}
            className={cn(handle, pool.id === selected?.id && "z-20 scale-125")}
            style={{ ...within(shown, size, origin), background: pool.color }}
          />
        );
      })}
    </div>
  );
}
