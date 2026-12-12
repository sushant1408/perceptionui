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
        <nav className="flex items-center gap-1">
          <Link
            href="/docs"
            className="inline-flex h-10 items-center rounded-md px-3 text-sm font-medium text-muted-foreground transition-colors duration-150 ease-out hover:text-foreground"
          >
            Docs
          </Link>
          <ThemeToggle />
        </nav>
      </header>

      <main className="mx-auto flex w-full max-w-6xl flex-1 flex-col justify-center gap-10 px-6 pt-12 pb-24">
        <LogoAnimated size={144} />

        <div className="flex max-w-4xl flex-col gap-6">
          <span className="inline-flex items-center gap-2 self-start rounded-full bg-brand-tint px-3 py-1 text-sm font-medium text-brand">
            <span aria-hidden="true" className="size-1.5 rounded-full bg-primary" />
            Coming soon
          </span>
          <h1 className="text-5xl leading-[1.02] font-semibold tracking-[-0.045em] text-balance sm:text-7xl">
            Components that <span className="text-brand">refuse</span> to be boring.
          </h1>
          <p className="max-w-[65ch] text-lg leading-relaxed text-pretty text-muted-foreground">
            Copy-paste React components built on Base UI and Tailwind, made to get your site
            noticed.
          </p>
        </div>
      </main>
    </div>
  );
}
