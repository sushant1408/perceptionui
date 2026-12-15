"use client";

import { mergeProps } from "@base-ui/react/merge-props";
import { useRender } from "@base-ui/react/use-render";
import { ImageOff } from "lucide-react";
import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";
import { cn } from "@/registry/perception/lib/utils";

export interface ImageOwnProps {
  /** What the image shows. Also names the fallback when the image fails. */
  alt: string;
  /** Width divided by height. Without it, `width` and `height` set the ratio. */
  ratio?: number;
  /**
   * How the image fills its box.
   * @defaultValue "cover"
   */
  fit?: "cover" | "contain";
  /**
   * The corners.
   * @defaultValue "default"
   */
  rounded?: "none" | "default" | "full";
  /** Shown when the image fails to load. A muted image-off icon by default. */
  fallback?: ReactNode;
}

type Status = "loading" | "loaded" | "error";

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
    status: "loading",
    instant: false,
  });
  // A new src starts over.
  if (state.src !== src) setState({ src, status: "loading", instant: false });
  const ref = useRef<HTMLImageElement>(null);

  // An image already loaded before hydration (cached, or faster than the script) fired its load
  // event before React listened, so read it from the element. It shows at once, with no fade.
  useEffect(() => {
    const element = ref.current;
    if (!element?.complete) return;
    setState((current) =>
      current.status === "loading"
        ? { ...current, status: element.naturalWidth > 0 ? "loaded" : "error", instant: true }
        : current,
    );
  }, [src]);

  const status = state.src === src ? state.status : "loading";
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
          status === "loaded" ? "opacity-100" : "opacity-0",
          !state.instant && "transition-opacity duration-150 ease-out motion-reduce:transition-none",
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
