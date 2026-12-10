import Link from "next/link";
import { Logo } from "@/components/brand/logo";
import { LogoAnimated } from "@/components/brand/logo-animated";
import { ThemeToggle } from "@/components/brand/theme-toggle";

export default function Home() {
  return (
    <div className="flex flex-1 flex-col">
      <header className="mx-auto flex w-full max-w-6xl items-center justify-between px-6 py-4">
        <Link href="/" className="rounded-md">
          <Logo />
        </Link>
        <ThemeToggle />
      </header>

      <main className="mx-auto flex w-full max-w-6xl flex-1 flex-col justify-center gap-10 px-6 pt-12 pb-24">
        <LogoAnimated size={144} />

        <div className="flex max-w-4xl flex-col gap-6">
          <span className="inline-flex items-center gap-2 self-start rounded-full bg-accent-tint px-3 py-1 text-sm font-medium text-accent-fg">
            <span aria-hidden="true" className="size-1.5 rounded-full bg-accent" />
            Coming soon
          </span>
          <h1 className="text-5xl leading-[1.02] font-semibold tracking-[-0.045em] text-balance sm:text-7xl">
            Components that <span className="text-accent-fg">refuse</span> to be boring.
          </h1>
          <p className="max-w-[65ch] text-lg leading-relaxed text-pretty text-muted">
            Copy-paste React components built on Base UI and Tailwind, made to get your site
            noticed.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <a
            href="#"
            className="inline-flex h-11 touch-manipulation items-center rounded-full bg-accent px-5 text-sm font-medium text-on-accent transition-[background-color,scale] duration-150 ease-out hover:bg-accent-hover active:scale-[0.97]"
          >
            Browse components
          </a>
          <a
            href="#"
            className="inline-flex h-11 touch-manipulation items-center rounded-full px-5 text-sm font-medium text-fg ring-1 ring-border transition-[background-color,scale] duration-150 ease-out ring-inset hover:bg-raised active:scale-[0.97]"
          >
            Read the docs
          </a>
        </div>
      </main>
    </div>
  );
}
