"use client";

import { mergeProps } from "@base-ui/react/merge-props";
import { useRender } from "@base-ui/react/use-render";
import { ImageOff } from "lucide-react";
import { useLayoutEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";
import { cn } from "@/registry/perception/lib/utils";

export interface ImageOwnProps {
  /** What the image shows. Also names the fallback when the image fails. */
  alt: string;
  /** Width divided by height. Without it, `width` and `height` set the ratio. */
  ratio?: number;
  /**
   * How the image fills its box: `cover` crops to fill it, `contain` shows the whole image.
   * @remarks `"cover" | "contain"`
   * @defaultValue "cover"
   */
  fit?: "cover" | "contain";
  /**
   * Corner rounding: square, the default radius, or fully round.
   * @remarks `"none" | "default" | "full"`
   * @defaultValue "default"
   */
  rounded?: "none" | "default" | "full";
  /** Shown when the image fails to load. A muted image-off icon by default. */
  fallback?: ReactNode;
}

// "pending" is the server's HTML and the moment before the first client paint: the image shows
// as is, so it appears without JavaScript and before hydration.
type Status = "pending" | "loading" | "loaded" | "error";

const corners = { none: "rounded-none", default: "rounded-lg", full: "rounded-full" };

/**
 * An image that never shifts the layout and never shows a broken-image icon. Its box is sized
 * before the image arrives, pulses while it loads, and fades the image in; a failed image shows
 * the fallback, still named by `alt`. `render` swaps in another image component, such as
 * `next/image`.
 */
function Image({
  src,
  alt,
  ratio,
  fit = "cover",
  rounded = "default",
  fallback,
  render,
  width,
  height,
  className,
  style,
  onLoad,
  onError,
  ...props
}: ImageOwnProps & useRender.ComponentProps<"img">) {
  const [state, setState] = useState<{ src: typeof src; status: Status; instant: boolean }>({
    src,
    status: "pending",
    instant: false,
  });
  // A new src starts over.
  if (state.src !== src) setState({ src, status: "pending", instant: false });
  const ref = useRef<HTMLImageElement>(null);

  // Before the first paint, read the element: already loaded (cached, or faster than the script)
  // shows at once with no fade; still in flight hides and pulses until its load event fades it in.
  useLayoutEffect(() => {
    const element = ref.current;
    setState((current) => {
      if (current.status !== "pending") return current;
      if (!element?.complete) return { ...current, status: "loading" };
      return { ...current, status: element.naturalWidth > 0 ? "loaded" : "error", instant: true };
    });
  }, [src]);

  const status = state.src === src ? state.status : "pending";
  const box = ratio ?? (typeof width === "number" && typeof height === "number" ? width / height : undefined);

  const image = useRender({
    defaultTagName: "img",
    render,
    ref,
    props: mergeProps<"img">(
      {
        src,
        alt,
        width,
        height,
        className: cn(
          "block size-full",
          fit === "contain" ? "object-contain" : "object-cover",
          status === "loading" && "opacity-0",
          status !== "pending" && !state.instant && "transition-opacity duration-150 ease-out motion-reduce:transition-none",
        ),
        onLoad: (event) => {
          setState((current) => ({ ...current, status: "loaded" }));
          onLoad?.(event);
        },
        onError: (event) => {
          setState((current) => ({ ...current, status: "error" }));
          onError?.(event);
        },
      },
      props,
    ),
  });

  return (
    <span
      data-slot="image"
      data-status={status}
      // The width caps the box through a variable, so a max-width class can still win.
      style={{
        aspectRatio: box,
        ...(typeof width === "number" && { "--image-width": `${width}px` }),
        ...(style as CSSProperties),
      }}
      className={cn(
        "relative inline-block w-full overflow-hidden bg-muted align-middle data-[status=loading]:motion-safe:animate-pulse",
        typeof width === "number" && "max-w-(--image-width)",
        "outline-1 -outline-offset-1 outline-black/10 dark:outline-white/10",
        corners[rounded],
        className,
      )}
    >
      {status === "error" ? (
        <span role="img" aria-label={alt} className="flex size-full items-center justify-center text-muted-foreground">
          {fallback ?? <ImageOff aria-hidden className="size-6" />}
        </span>
      ) : (
        image
      )}
    </span>
  );
}

export { Image };
