"use client";

import { ErrorView } from "@/components/site/error-view";
import "./globals.css";

/**
 * Shown when the root layout itself throws, so it brings its own <html> and <body>. It starts dark, the site's
 * default, since the theme script lives in the layout that failed.
 */
export default function GlobalError({ error, retry }: { error: unknown; retry: () => void; reset: () => void }) {
  return (
    <html lang="en" data-theme="dark" className="dark h-full">
      <body className="flex min-h-full flex-col">
        <ErrorView error={error} retry={retry} />
      </body>
    </html>
  );
}
