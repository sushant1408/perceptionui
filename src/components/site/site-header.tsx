import { header } from "@/site/config";
import { SiteBar } from "./site-bar";

/** The site's navigation, and the room it takes at the top of a page, unless `over` lays it on a hero. */
export function SiteHeader({ over = false }: { over?: boolean }) {
  return (
    <>
      <SiteBar {...header} />
      {!over && <div aria-hidden className="h-20 shrink-0" />}
    </>
  );
}
