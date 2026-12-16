import { Accessibility, ArrowRight, Palette, Spline, Terminal } from "lucide-react";
import Link from "next/link";
import { LogoAnimated } from "@/components/brand/logo-animated";
import { ShowcaseTile } from "@/components/site/showcase-tile";
import { SiteFooter } from "@/components/site/site-footer";
import { SiteHeader } from "@/components/site/site-header";
import { catalogEntries } from "@/lib/catalog";
import { source } from "@/lib/source";
import ColorPickerCompact from "@/registry/perception/examples/color-picker-compact";
import DatePickerDemo from "@/registry/perception/examples/date-picker-demo";
import DialogDemo from "@/registry/perception/examples/dialog-demo";
import RatingDemo from "@/registry/perception/examples/rating-demo";
import SliderDemo from "@/registry/perception/examples/slider-demo";
import TabsActiveLabel from "@/registry/perception/examples/tabs-active-label";
import { buttonVariants } from "@/registry/perception/ui/button";
import { Marquee, MarqueeContent, MarqueeFade, MarqueeItem } from "@/registry/perception/ui/marquee";

const principles = [
  {
    icon: Accessibility,
    title: "Accessible by default",
    body: "Built on Base UI, so keyboard, focus and screen readers are handled. Every control has a 44px target on touch.",
  },
  {
    icon: Terminal,
    title: "Yours to own",
    body: "Add a component with the shadcn CLI, or copy the file in. The code lives in your project, so change anything.",
  },
  {
    icon: Spline,
    title: "Motion with manners",
    body: "Every animation is tuned by hand, can be interrupted midway, and steps aside when someone prefers reduced motion.",
  },
  {
    icon: Palette,
    title: "Light and dark, in OKLCH",
    body: "Colors are OKLCH tokens, checked for contrast in both themes, so they stay even as you make them yours.",
  },
];

const sectionTitle = "text-3xl font-semibold tracking-[-0.035em] text-balance sm:text-4xl";

export default function Home() {
  const components = catalogEntries(source.getPages(), "components");
  return (
    <div className="flex flex-1 flex-col">
      <SiteHeader />

      <main className="flex flex-1 flex-col gap-24 pb-24">
        <section className="mx-auto flex w-full max-w-6xl flex-col gap-10 px-6 pt-12 sm:pt-16">
          <LogoAnimated size={120} />
          <div className="flex max-w-4xl flex-col gap-6">
            <span className="inline-flex items-center gap-2 self-start rounded-full bg-brand-tint px-3 py-1 text-sm font-medium text-brand">
              <span aria-hidden="true" className="size-1.5 rounded-full bg-primary" />
              {components.length} components, ready to copy
            </span>
            <h1 className="text-5xl leading-[1.02] font-semibold tracking-[-0.045em] text-balance sm:text-7xl">
              Components that <span className="text-brand">refuse</span> to be boring.
            </h1>
            <p className="max-w-[60ch] text-lg leading-relaxed text-pretty text-muted-foreground">
              Copy-paste React components built on Base UI and Tailwind CSS. Every detail and every interaction is made
              to get your site noticed.
            </p>
            <div className="flex flex-wrap items-center gap-3">
              <Link href="/components" className={buttonVariants({ size: "lg" })}>
                Browse components
                <ArrowRight data-icon="inline-end" aria-hidden />
              </Link>
              <Link href="/docs/installation" className={buttonVariants({ size: "lg", variant: "outline" })}>
                Get started
              </Link>
            </div>
          </div>
        </section>

        <section aria-label="Every component" className="flex flex-col">
          <Marquee aria-label="Every component" speed={40} gap={8} className="w-full">
            {/* Full-bleed, so the edges fade over a wider stretch than a contained marquee. */}
            <MarqueeFade size={120} />
            <MarqueeContent>
              {components.map((entry) => (
                <MarqueeItem key={entry.url}>
                  <Link
                    href={entry.url}
                    className="inline-flex h-9 items-center rounded-full px-3.5 text-sm text-muted-foreground shadow-[inset_0_0_0_1px_var(--color-border)] outline-1 -outline-offset-1 outline-transparent transition-[color,background-color,outline-color,box-shadow] duration-150 ease-out hover:bg-accent hover:text-foreground focus-visible:outline-ring focus-visible:ring-2 focus-visible:ring-ring/20"
                  >
                    {entry.title}
                  </Link>
                </MarqueeItem>
              ))}
            </MarqueeContent>
          </Marquee>
        </section>

        <section className="mx-auto flex w-full max-w-6xl flex-col gap-8 px-6">
          <div className="flex flex-col gap-3">
            <h2 className={sectionTitle}>Try them right here.</h2>
            <p className="max-w-[60ch] text-pretty text-muted-foreground">
              These are the real components, not screenshots. Drag, type, tab through them, and open the dialog.
            </p>
          </div>
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            <ShowcaseTile title="Color Picker" href="/docs/components/color-picker" className="lg:row-span-2">
              <ColorPickerCompact />
            </ShowcaseTile>
            <ShowcaseTile title="Dialog" href="/docs/components/dialog">
              <DialogDemo />
            </ShowcaseTile>
            <ShowcaseTile title="Tabs" href="/docs/components/tabs">
              <div className="w-full max-w-sm">
                <TabsActiveLabel />
              </div>
            </ShowcaseTile>
            <ShowcaseTile title="Date Picker" href="/docs/components/date-picker">
              <DatePickerDemo />
            </ShowcaseTile>
            {/* Five tiles fill both grids: three rows of two (this one full width), or two rows of three. */}
            <ShowcaseTile title="Slider and Rating" href="/docs/components/slider" className="md:col-span-2 lg:col-span-1">
              <div className="flex w-full max-w-60 flex-col items-center gap-6">
                <SliderDemo />
                <RatingDemo />
              </div>
            </ShowcaseTile>
          </div>
        </section>

        <section className="mx-auto flex w-full max-w-6xl flex-col gap-10 px-6">
          <h2 className={sectionTitle}>Details you feel before you notice them.</h2>
          <ul className="grid gap-x-8 gap-y-10 sm:grid-cols-2 lg:grid-cols-4">
            {principles.map(({ icon: Icon, title, body }) => (
              <li key={title} className="flex flex-col gap-2.5">
                <Icon aria-hidden strokeWidth={1.75} className="size-5 text-brand" />
                <h3 className="font-medium">{title}</h3>
                <p className="text-sm leading-relaxed text-pretty text-muted-foreground">{body}</p>
              </li>
            ))}
          </ul>
        </section>

        <section className="mx-auto w-full max-w-6xl px-6">
          <div className="flex flex-col items-start gap-6 rounded-2xl bg-card p-8 shadow-[0_0_0_1px_oklch(0_0_0/0.06),0_1px_2px_oklch(0_0_0/0.04)] sm:p-12 dark:shadow-[inset_0_0_0_1px_oklch(1_0_0/0.08)]">
            <h2 className={sectionTitle}>Start with one component.</h2>
            <p className="max-w-[60ch] text-pretty text-muted-foreground">
              Set up once, then add what you need. Each component brings only the pieces it uses.
            </p>
            <code className="max-w-full overflow-x-auto rounded-lg bg-background px-4 py-3 font-mono text-sm whitespace-nowrap shadow-[inset_0_0_0_1px_var(--color-border)]">
              npx shadcn@latest add https://perceptionui.dev/r/dialog.json
            </code>
            <div className="flex flex-wrap items-center gap-3">
              <Link href="/docs/installation" className={buttonVariants({ size: "lg" })}>
                Get started
              </Link>
              <Link href="/components" className={buttonVariants({ size: "lg", variant: "ghost" })}>
                See all components
              </Link>
            </div>
          </div>
        </section>
      </main>

      <SiteFooter />
    </div>
  );
}
