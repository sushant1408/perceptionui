"use client";

import { createContext, useCallback, useContext, type ComponentProps, type Ref } from "react";
import { cn } from "@/registry/perception/lib/utils";

type SkeletonVariant = "pulse" | "wave" | "shimmer";

interface SkeletonOwnProps {
  /**
   * How the placeholder moves. `pulse` breathes every bone together, `wave` ripples the bones of a
   * `SkeletonGroup` in reading order, and `shimmer` sweeps one band across the page. Defaults to the
   * group's variant, or `pulse`.
   */
  variant?: SkeletonVariant;
}

interface SkeletonGroupOwnProps {
  /** The variant for every skeleton inside the group that doesn't set its own. */
  variant?: SkeletonVariant;
}

const SkeletonVariantContext = createContext<SkeletonVariant | undefined>(undefined);

/** An overlay of the text color that fades in and out, so a bone moves as far from the page in both themes. */
const breath = "after:absolute after:inset-0 after:rounded-[inherit] after:bg-foreground/7 after:opacity-0";

const variants: Record<SkeletonVariant, string> = {
  pulse: cn(breath, "motion-safe:after:animate-skeleton-breathe"),
  // Lags each bone by the --skeleton-index its group writes; the stagger is inside the animation.
  wave: cn(breath, "motion-safe:after:animate-skeleton-wave"),
  // One band fixed to the viewport, so it crosses every bone at the same speed. A near-white bone
  // needs 60% white to lift as much as a near-black one does with 7% of the text color.
  shimmer: cn(
    "[--skeleton-gleam:color-mix(in_oklch,white_60%,transparent)]",
    "dark:[--skeleton-gleam:color-mix(in_oklch,var(--foreground)_7%,transparent)]",
    "bg-fixed bg-no-repeat bg-size-[420px_100%]",
    "motion-safe:bg-[linear-gradient(90deg,transparent,var(--skeleton-gleam),transparent)] motion-safe:animate-skeleton-shimmer",
  ),
};

/**
 * A placeholder shaped like the content that is loading. Size and shape it with `className` to match
 * the loaded content, so nothing shifts when it arrives. It stands still when the user asks for
 * reduced motion.
 */
function Skeleton({ variant, className, ...props }: SkeletonOwnProps & ComponentProps<"div">) {
  const group = useContext(SkeletonVariantContext);
  const resolved = variant ?? group ?? "pulse";
  return (
    <div
      aria-hidden="true"
      data-slot="skeleton"
      data-variant={resolved}
      className={cn("relative overflow-hidden rounded-md bg-accent", variants[resolved], className)}
      {...props}
    />
  );
}

/**
 * Wraps a loading screen: it sets one variant for the skeletons inside it, marks the region busy,
 * and numbers its wave skeletons in reading order so the ripple follows the page. A group inside
 * another takes the outer variant unless it sets its own, and leaves the numbering to the outermost.
 */
function SkeletonGroup({ variant, ref, ...props }: SkeletonGroupOwnProps & ComponentProps<"div">) {
  const outer = useContext(SkeletonVariantContext);
  const outermost = outer === undefined;

  // Numbers on mount, then whenever bones are added, removed or change variant anywhere inside,
  // including rows a child component adds from its own state.
  const attach = useCallback(
    (node: HTMLDivElement) => {
      const cleanup = assignRef(ref, node);
      let observer: MutationObserver | undefined;
      if (outermost) {
        numberWaveBones(node);
        observer = new MutationObserver(() => numberWaveBones(node));
        observer.observe(node, { childList: true, subtree: true, attributes: true, attributeFilter: ["data-variant"] });
      }
      return () => {
        observer?.disconnect();
        if (typeof cleanup === "function") cleanup();
        else assignRef(ref, null);
      };
    },
    [ref, outermost],
  );

  return (
    <SkeletonVariantContext value={variant ?? outer ?? "pulse"}>
      <div aria-busy="true" data-slot="skeleton-group" ref={attach} {...props} />
    </SkeletonVariantContext>
  );
}

function numberWaveBones(group: HTMLElement) {
  const bones = group.querySelectorAll<HTMLElement>("[data-slot=skeleton][data-variant=wave]");
  bones.forEach((bone, index) => bone.style.setProperty("--skeleton-index", String(index)));
}

/** Sets a ref, returning the cleanup a React 19 callback ref may give back. */
function assignRef<T>(ref: Ref<T> | undefined, value: T | null): void | (() => void) {
  if (typeof ref === "function") return ref(value as T) ?? undefined;
  if (ref) ref.current = value as T;
}

export { Skeleton, SkeletonGroup, type SkeletonGroupOwnProps, type SkeletonOwnProps, type SkeletonVariant };
