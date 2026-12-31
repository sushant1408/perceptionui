import { ArrowRight } from "lucide-react";
import Link from "next/link";
import { GradientBackground } from "@/registry/perception/ui/gradient-background";

/** The way from the backgrounds to making one: a strip of the generator's own gradient. */
export function GeneratorLink() {
  return (
    <Link
      href="/gradient-generator"
      className="group/generator relative flex min-h-28 items-center overflow-hidden rounded-2xl bg-background px-5 py-6 outline-1 -outline-offset-1 outline-border transition-[outline-color,box-shadow] duration-150 ease-out hover:outline-foreground/25 focus-visible:outline-ring focus-visible:ring-2 focus-visible:ring-ring/20 sm:px-7"
    >
      <GradientBackground />
      <span className="relative flex max-w-[60%] flex-col gap-1 sm:max-w-sm">
        <span className="flex items-center gap-2 font-medium">
          Make your own gradient
          <ArrowRight aria-hidden className="size-4 transition-[translate] duration-150 ease-out group-hover/generator:translate-x-0.5 motion-reduce:transition-none" />
        </span>
        <span className="text-sm text-pretty text-muted-foreground">Drag the colors into place, then copy the code.</span>
      </span>
    </Link>
  );
}
