"use client";

import { useLayoutEffect, useRef, useState } from "react";

/** The trigger as the Morph sees it: where it is, its corner radius and its color. */
export type MorphTrigger = {
  rect: { left: number; top: number; width: number; height: number };
  radius: string;
  background: string;
  connected: boolean;
};

/**
 * The Morph's custom properties (from perceptionui/tailwind.css): the trigger's offset from the
 * viewport centre, where the dialog rests, its size, radius and color. `null` means there is
 * nothing to grow from (opened from code, a trigger that left the page or has no size), and the
 * dialog fades in from the centre instead.
 */
export function morphOrigin(
  trigger: MorphTrigger | null,
  viewport: { width: number; height: number },
): Record<string, string> | null {
  if (!trigger?.connected) return null;
  const { left, top, width, height } = trigger.rect;
  if (width === 0 || height === 0) return null;
  const transparent = trigger.background === "transparent" || trigger.background === "rgba(0, 0, 0, 0)";
  return {
    "--morph-x": `${left + width / 2 - viewport.width / 2}px`,
    "--morph-y": `${top + height / 2 - viewport.height / 2}px`,
    "--morph-w": `${width}px`,
    "--morph-h": `${height}px`,
    "--morph-radius": trigger.radius || "0px",
    "--morph-from": transparent ? "var(--accent)" : trigger.background,
  };
}

function measure(element: Element | null): MorphTrigger | null {
  if (!(element instanceof HTMLElement)) return null;
  const rect = element.getBoundingClientRect();
  const style = getComputedStyle(element);
  return {
    rect: { left: rect.left, top: rect.top, width: rect.width, height: rect.height },
    radius: style.borderRadius,
    background: style.backgroundColor,
    connected: element.isConnected,
  };
}

function measureOrigin(trigger: Element | null) {
  // The scroll lock reserves the scrollbar's gutter, so the dialog centres on the client area.
  const { clientWidth, clientHeight } = document.documentElement;
  return morphOrigin(measure(trigger), { width: clientWidth, height: clientHeight });
}

type OpenChangeDetails = { trigger?: Element | null };

/**
 * The Morph's bookkeeping for a dialog root: which trigger opened it, where to grow from and
 * shrink back to. Spread the returned handlers onto Base UI's Dialog or AlertDialog root, and give
 * `origin` to the popup's style. Measures once on open and once on close; nothing runs per frame.
 */
export function useMorph<Details extends OpenChangeDetails>({
  open,
  onOpenChange,
  onOpenChangeComplete,
}: {
  open?: boolean;
  onOpenChange?: (open: boolean, details: Details) => void;
  onOpenChangeComplete?: (open: boolean) => void;
}) {
  const trigger = useRef<Element | null>(null);
  const [origin, setOrigin] = useState<Record<string, string> | null>(null);

  // Closed from code, the dialog never hears onOpenChange: measure the way back here instead.
  const wasOpen = useRef(open);
  useLayoutEffect(() => {
    if (wasOpen.current && open === false) setOrigin(measureOrigin(trigger.current));
    wasOpen.current = open;
  }, [open]);

  // A trigger removed by the same click that closed the dialog (a deleted card) is still on the
  // page when the close is measured; once the removal commits, fall back to the centre fade.
  // It runs after every commit, so a removal in a later render is caught too; clearing `origin`
  // makes the guard false, so it can't loop.
  // eslint-disable-next-line react-hooks/exhaustive-deps
  useLayoutEffect(() => {
    if (origin && !trigger.current?.isConnected) setOrigin(null);
  });

  return {
    origin,
    onOpenChange: (next: boolean, details: Details) => {
      if (next) trigger.current = details.trigger ?? null;
      setOrigin(measureOrigin(trigger.current));
      onOpenChange?.(next, details);
    },
    onOpenChangeComplete: (next: boolean) => {
      // Forget the trigger once closed, so a later open from code doesn't grow from it.
      if (!next) {
        trigger.current = null;
        setOrigin(null);
      }
      onOpenChangeComplete?.(next);
    },
  };
}
