import { ChevronRight } from "lucide-react";
import Link from "next/link";
import { BrandLogo, type BrandName } from "@/components/brand-logo";

const frameworks: { slug: BrandName; name: string; line: string }[] = [
  { slug: "next", name: "Next.js", line: "With next-themes." },
  { slug: "react-router", name: "React Router", line: "With remix-themes, saved in a cookie." },
  { slug: "vite", name: "Vite", line: "With the Theme Provider." },
  { slug: "tanstack-start", name: "TanStack Start", line: "With the Theme Provider." },
  { slug: "astro", name: "Astro", line: "An inline script and a React island." },
];

/** The Dark mode guides as cards, each with its framework's logo. */
export function FrameworkCards() {
  return (
    <div className="not-prose my-6 grid gap-3 sm:grid-cols-2">
      {frameworks.map(({ slug, name, line }) => (
        <Link
          key={slug}
          href={`/docs/dark-mode/${slug}`}
          className="group flex items-center gap-3 rounded-xl bg-card p-3 text-card-foreground inset-ring inset-ring-foreground/10 transition-[background-color,box-shadow] duration-150 ease-out hover:bg-accent/60 hover:inset-ring-foreground/15 outline-none focus-visible:ring-2 focus-visible:ring-ring/30"
        >
          {/* A white tile in both themes, like an app icon, so every logo shows in its own colors. */}
          <span className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-white shadow-[0_1px_2px_oklch(0_0_0/0.08)] inset-ring inset-ring-black/10">
            <BrandLogo name={slug} on="light" className="size-5" />
          </span>
          <span className="flex min-w-0 flex-1 flex-col gap-0.5">
            <span className="text-sm font-medium">{name}</span>
            <span className="text-[13px] text-muted-foreground">{line}</span>
          </span>
          <ChevronRight
            aria-hidden
            className="size-4 shrink-0 text-muted-foreground transition-[translate,color] duration-150 ease-out group-hover:translate-x-0.5 group-hover:text-foreground motion-reduce:transition-none"
          />
        </Link>
      ))}
    </div>
  );
}
