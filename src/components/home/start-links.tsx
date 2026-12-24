import { ArrowRight } from "lucide-react";
import Link from "next/link";
import { buttonVariants } from "@/registry/perception/ui/button";

/** The home page's two ways in. The hero and the closing section both end on them. */
export function StartLinks() {
  return (
    <div className="flex flex-wrap items-center gap-3">
      <Link href="/components" className={buttonVariants({ size: "lg" })}>
        Browse components
        <ArrowRight data-icon="inline-end" aria-hidden />
      </Link>
      <Link href="/docs/installation" className={buttonVariants({ size: "lg", variant: "outline" })}>
        Get started
      </Link>
    </div>
  );
}
