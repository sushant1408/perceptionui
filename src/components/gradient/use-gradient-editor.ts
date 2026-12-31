"use client";

import { useSearchParams } from "next/navigation";
import { useCallback, useEffect, useReducer, useRef, useState } from "react";
import { flipped } from "@/lib/gradient/geometry";
import { decodeGradient, DEFAULT_GRADIENT, encodeGradient, type Gradient, MAX_POOLS, type Pool } from "@/lib/gradient/model";

/** A pool with an identity of its own, so it stays the same one as the order changes. */
export type EditedPool = Pool & { id: number };
export type EditedGradient = Omit<Gradient, "pools"> & { pools: EditedPool[] };

/** The address parameter a gradient is kept in. */
export const PARAM = "g";
const STEPS = 100;
/** Changes of one kind closer together than this, like the frames of a drag, undo as one. */
const ONE_STEP = 1000;

let lastId = 0;
export const withIds = (gradient: Gradient): EditedGradient => ({ ...gradient, pools: gradient.pools.map((pool) => ({ ...pool, id: ++lastId })) });

export type History = { past: EditedGradient[]; present: EditedGradient; future: EditedGradient[]; kind?: string; at: number };
export type Step =
  | { type: "change"; change: (gradient: EditedGradient) => EditedGradient; kind?: string; at: number }
  | { type: "undo" }
  | { type: "redo" };

export function remember(history: History, step: Step): History {
  const { past, present, future } = history;
  if (step.type === "undo") return past.length ? { past: past.slice(0, -1), present: past.at(-1)!, future: [present, ...future], at: 0 } : history;
  if (step.type === "redo") return future.length ? { past: [...past, present], present: future[0], future: future.slice(1), at: 0 } : history;
  const next = step.change(present);
  if (next === present) return history;
  const same = step.kind !== undefined && step.kind === history.kind && step.at - history.at < ONE_STEP;
  return { past: same ? past : [...past, present].slice(-STEPS), present: next, future: [], kind: step.kind, at: step.at };
}

/** The address with this gradient in it, or without one for the gradient the page opens with. */
export function addressOf(gradient: Gradient) {
  const url = new URL(location.href);
  const code = encodeGradient(gradient);
  if (code === encodeGradient(DEFAULT_GRADIENT)) url.searchParams.delete(PARAM);
  else url.searchParams.set(PARAM, code);
  url.hash = "";
  return url;
}

/** Everything the generator can do to a gradient, with undo, and the address kept in step so any moment can be shared. */
export function useGradientEditor() {
  const param = useSearchParams().get(PARAM);
  const [history, dispatch] = useReducer(remember, param, (code) => ({ past: [], present: withIds(decodeGradient(code) ?? DEFAULT_GRADIENT), future: [], at: 0 }));
  const gradient = history.present;
  const [chosen, setChosen] = useState(gradient.pools.at(-1)?.id);
  const [locked, setLocked] = useState<ReadonlySet<number>>(new Set());
  // Undo can bring back a gradient without the chosen pool. The front one stands in for it, if there is one.
  const selected = gradient.pools.find((pool) => pool.id === chosen) ?? gradient.pools.at(-1);

  const change = useCallback((next: (gradient: EditedGradient) => EditedGradient, kind?: string) => dispatch({ type: "change", change: next, kind, at: Date.now() }), []);
  const undo = useCallback(() => dispatch({ type: "undo" }), []);
  const redo = useCallback(() => dispatch({ type: "redo" }), []);

  const load = useCallback(
    (next: Gradient) => {
      const loaded = withIds(next);
      change(() => loaded);
      setChosen(loaded.pools.at(-1)?.id);
    },
    [change],
  );

  // The address this page last wrote or read, to tell its own changes from a link followed to it.
  const known = useRef(param);
  useEffect(() => {
    if (param === known.current) return;
    known.current = param;
    load(decodeGradient(param) ?? DEFAULT_GRADIENT);
  }, [param, load]);
  useEffect(() => {
    // Browsers limit how often an address can change, so a drag is written once it rests.
    const timer = setTimeout(() => {
      const url = addressOf(gradient);
      const code = url.searchParams.get(PARAM);
      if (code === new URLSearchParams(location.search).get(PARAM)) return;
      known.current = code;
      window.history.replaceState(null, "", url);
    }, 300);
    return () => clearTimeout(timer);
  }, [gradient]);

  const set = (rest: Partial<Omit<Gradient, "pools">>, kind?: string) => change((current) => ({ ...current, ...rest }), kind);
  const setPool = (id: number, part: Partial<Pool>, kind?: string) =>
    change((current) => ({ ...current, pools: current.pools.map((pool) => (pool.id === id ? { ...pool, ...part } : pool)) }), kind);

  /** Adds a pool in front and chooses it. */
  const add = (pool: Pool) => {
    if (gradient.pools.length >= MAX_POOLS) return;
    const added = { ...pool, id: ++lastId };
    change((current) => ({ ...current, pools: [...current.pools, added] }));
    setChosen(added.id);
  };

  /** Removes a pool, and returns the one chosen in its place, if any is left. */
  const remove = (id: number) => {
    const at = gradient.pools.findIndex((pool) => pool.id === id);
    const next = (gradient.pools[at + 1] ?? gradient.pools[at - 1])?.id;
    change((current) => ({ ...current, pools: current.pools.filter((pool) => pool.id !== id) }));
    setChosen(next);
    return next;
  };

  /** Moves a pool one place toward the front (1) or the back (-1). */
  const move = (id: number, by: 1 | -1) =>
    change((current) => {
      const from = current.pools.findIndex((pool) => pool.id === id);
      const to = from + by;
      if (to < 0 || to >= current.pools.length) return current;
      const pools = [...current.pools];
      [pools[from], pools[to]] = [pools[to], pools[from]];
      return { ...current, pools };
    });

  /** Gives every unlocked pool the part at its place in the list. */
  const deal = (parts: Partial<Pool>[]) =>
    change((current) => ({ ...current, pools: current.pools.map((pool, index) => (locked.has(pool.id) ? pool : { ...pool, ...parts[index] })) }));

  const toggleLock = (id: number) =>
    setLocked((current) => {
      const next = new Set(current);
      if (!next.delete(id)) next.add(id);
      return next;
    });

  return {
    gradient,
    selected,
    select: setChosen,
    locked,
    toggleLock,
    canUndo: history.past.length > 0,
    canRedo: history.future.length > 0,
    undo,
    redo,
    load,
    set,
    setPool,
    add,
    remove,
    move,
    deal,
    flip: (axis: "x" | "y") => change((current) => flipped(current, axis)),
  };
}

export type GradientEditor = ReturnType<typeof useGradientEditor>;
