import type { ReactNode } from "react";

/**
 * The breadcrumb the small-screen heading bar shows: the page's folders, the page, then the
 * section being read once the reader has scrolled to one.
 */
export function tocTrail(path: readonly { name?: ReactNode }[], heading: ReactNode | undefined): ReactNode[] {
  const trail = path.map((node) => node.name).filter((name) => name !== undefined && name !== null && name !== "");
  return heading === undefined || heading === null ? trail : [...trail, heading];
}
