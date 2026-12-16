"use client";

import { ErrorView } from "@/components/site/error-view";

/** Shown in place of a page that throws, inside the site's layout. */
export default function Error({ error, retry }: { error: unknown; retry: () => void; reset: () => void }) {
  return <ErrorView error={error} retry={retry} />;
}
