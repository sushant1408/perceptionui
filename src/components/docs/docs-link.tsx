"use client";

import { LoaderCircleIcon } from "lucide-react";
import NextLink, { useLinkStatus } from "next/link";
import { useRouter } from "next/navigation";
import type { ComponentProps } from "react";
import { preloadPage } from "./preload-page";

const warmed = new Set<string>();

/**
 * The link Fumadocs renders for every internal docs link. Links on screen prefetch only the frame
 * all docs pages share, which holds none of a page's content, so a click would wait on the server.
 * Pointing at a link (or focusing it) fetches that whole page, which is static and served from
 * the CDN, and starts loading its demos, so by the click it's ready.
 */
export function DocsLink({
  href = "#",
  prefetch,
  onPointerEnter,
  onFocus,
  children,
  ...props
}: ComponentProps<"a"> & { prefetch?: boolean }) {
  const router = useRouter();
  const isPage = href.startsWith("/");

  const warm = () => {
    if (!isPage) return;
    const path = href.split(/[?#]/)[0];
    if (warmed.has(path)) return;
    warmed.add(path);
    router.prefetch(path, { kind: "full" });
    preloadPage(path);
  };

  return (
    <NextLink
      href={href}
      prefetch={prefetch}
      onPointerEnter={(event) => {
        warm();
        onPointerEnter?.(event);
      }}
      onFocus={(event) => {
        warm();
        onFocus?.(event);
      }}
      {...props}
    >
      {children}
      {isPage && <PendingHint />}
    </NextLink>
  );
}

/** A spinner on a link whose click is still waiting. It fades in late, so fast clicks never show it. */
function PendingHint() {
  const { pending } = useLinkStatus();
  if (!pending) return null;
  return (
    <LoaderCircleIcon
      aria-hidden="true"
      data-slot="link-pending"
      className="ms-auto size-3.5 shrink-0 text-muted-foreground transition-opacity delay-150 duration-150 starting:opacity-0 motion-safe:animate-spin"
    />
  );
}
