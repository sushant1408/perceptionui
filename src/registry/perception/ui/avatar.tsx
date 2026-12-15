"use client";

import { Avatar as BaseAvatar } from "@base-ui/react/avatar";
import type { ComponentProps } from "react";
import { cn } from "@/registry/perception/lib/utils";

/** Base UI parts take a className string or a function of their state; this resolves both before merging. */
type StateClassName<State> = string | ((state: State) => string | undefined) | undefined;
const merge =
  <State,>(base: string, className: StateClassName<State>) =>
  (state: State) =>
    cn(base, typeof className === "function" ? className(state) : className);

export interface AvatarOwnProps {
  /**
   * 24px, 32px or 40px across. The fallback's text, the badge and a group's count scale with it.
   * @remarks `"sm" | "default" | "lg"`
   * @defaultValue "default"
   */
  size?: "sm" | "default" | "lg";
}

/** A person's picture, with their initials or an icon in its place until it loads or when it can't. */
function Avatar({ size = "default", className, ...props }: AvatarOwnProps & BaseAvatar.Root.Props) {
  return (
    <BaseAvatar.Root
      data-slot="avatar"
      data-size={size}
      className={merge(
        "group/avatar relative flex size-8 shrink-0 rounded-full select-none data-[size=sm]:size-6 data-[size=lg]:size-10",
        className,
      )}
      {...props}
    />
  );
}

/**
 * The picture. It shares the avatar's box with the fallback and stays invisible while it loads or
 * after it fails, so the fallback shows through instead of a broken-image icon.
 */
function AvatarImage({ className, ...props }: BaseAvatar.Image.Props) {
  return (
    <BaseAvatar.Image
      data-slot="avatar-image"
      className={merge(
        "absolute inset-0 size-full rounded-full object-cover outline-1 -outline-offset-1 outline-black/10 data-loading:invisible data-error:invisible dark:outline-white/10",
        className,
      )}
      {...props}
    />
  );
}

/** Initials or an icon. Set `delay` (in ms) so a picture that loads quickly never flashes the fallback first. */
function AvatarFallback({ className, ...props }: BaseAvatar.Fallback.Props) {
  return (
    <BaseAvatar.Fallback
      data-slot="avatar-fallback"
      className={merge(
        "absolute inset-0 flex items-center justify-center rounded-full bg-muted text-xs font-medium text-muted-foreground group-data-[size=lg]/avatar:text-sm [&_svg]:size-4 group-data-[size=sm]/avatar:[&_svg]:size-3",
        className,
      )}
      {...props}
    />
  );
}

/** A status dot or a small icon at the avatar's bottom corner, ringed in the page color so it reads as cut out. */
function AvatarBadge({ className, ...props }: ComponentProps<"span">) {
  return (
    <span
      data-slot="avatar-badge"
      className={cn(
        "absolute end-0 bottom-0 z-10 flex size-2.5 items-center justify-center rounded-full bg-primary text-primary-foreground ring-2 ring-background",
        "group-data-[size=sm]/avatar:size-2 group-data-[size=lg]/avatar:size-3",
        "has-[svg]:size-4 group-data-[size=sm]/avatar:has-[svg]:size-3 group-data-[size=lg]/avatar:has-[svg]:size-4.5 [&_svg]:size-3 group-data-[size=sm]/avatar:[&_svg]:size-2",
        className,
      )}
      {...props}
    />
  );
}

/** Avatars that overlap, each ringed in the page color so the overlap reads cleanly. */
function AvatarGroup({ className, ...props }: ComponentProps<"div">) {
  return (
    <div
      data-slot="avatar-group"
      className={cn(
        "group/avatar-group flex -space-x-2 *:data-[slot=avatar]:ring-2 *:data-[slot=avatar]:ring-background",
        className,
      )}
      {...props}
    />
  );
}

/** How many more people the group stands for, sized to match the avatars beside it. */
function AvatarGroupCount({ className, ...props }: ComponentProps<"div">) {
  return (
    <div
      data-slot="avatar-group-count"
      className={cn(
        "relative flex size-8 shrink-0 items-center justify-center rounded-full bg-muted text-xs font-medium text-muted-foreground tabular-nums ring-2 ring-background [&_svg]:size-4",
        "group-has-data-[size=sm]/avatar-group:size-6 group-has-data-[size=lg]/avatar-group:size-10 group-has-data-[size=lg]/avatar-group:text-sm",
        className,
      )}
      {...props}
    />
  );
}

export { Avatar, AvatarBadge, AvatarFallback, AvatarGroup, AvatarGroupCount, AvatarImage };
