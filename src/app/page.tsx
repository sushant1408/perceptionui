import { ArrowRight } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { AccentProvider } from "@/components/home/accent";
import { Chapter } from "@/components/home/chapter";
import { ColorLab } from "@/components/home/color-lab";
import { DetailPlates } from "@/components/home/detail-plates";
import { Faq } from "@/components/home/faq";
import { RefuseLine } from "@/components/home/refuse-line";
import { Hero } from "@/components/home/hero";
import { InstallSteps } from "@/components/home/install-steps";
import { KeyboardLab } from "@/components/home/keyboard-lab";
import { MotionLab } from "@/components/home/motion-lab";
import { Showcase } from "@/components/home/showcase";
import { CollectionCards } from "@/components/site/explore";
import { SiteFooter } from "@/components/site/site-footer";
import { SiteHeader } from "@/components/site/site-header";
import { catalogEntries } from "@/lib/catalog";
import { collectionsOf } from "@/lib/collections";
import { source } from "@/lib/source";
import { shareMetadata, SITE } from "@/lib/share";
import { buttonVariants } from "@/registry/perception/ui/button";

export const metadata: Metadata = shareMetadata({
  path: "/",
  title: "PerceptionUI",
  description: "Components that refuse to be boring. Copy-paste React components built on Base UI and Tailwind.",
});

// Tells search engines what the site is and which image is its logo.
const structuredData = {
  "@context": "https://schema.org",
  "@graph": [
    { "@type": "WebSite", name: SITE.name, url: SITE.url },
    { "@type": "Organization", name: SITE.name, url: SITE.url, logo: `${SITE.url}/apple-icon` },
  ],
};

export default function Home() {
  const components = catalogEntries(source.getPages(), "components");
  return (
    <AccentProvider>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData).replace(/</g, "\\u003c") }}
      />
      <div className="flex flex-1 flex-col">
        <SiteHeader />

        <main className="flex flex-1 flex-col">
          <Hero />
          <Chapter
            id="detail"
            n="01"
            title="Detail is the product."
            lead="Nobody sees a 44px target or a nested radius. Everybody feels them. Four details, under the glass."
          >
            <DetailPlates />
          </Chapter>
          <Chapter
            id="motion"
            n="02"
            title="Motion that answers you."
            lead="Every animation is tuned by hand and can be interrupted midway. Scrub the dialog's opening and watch it ride its curve, then open the real one."
          >
            <MotionLab />
          </Chapter>
          <Chapter
            id="color"
            n="03"
            title="Your color, everywhere at once."
            lead="Every color is an OKLCH token, checked for contrast in light and dark. Change one, and every component follows."
          >
            <ColorLab />
          </Chapter>
          <Chapter
            id="access"
            n="04"
            title="Put the mouse down."
            lead="Built on Base UI, so keyboard, focus and screen readers come handled. Tab through the form and read what gets announced."
          >
            <KeyboardLab />
          </Chapter>
          <Chapter
            id="install"
            n="05"
            title="Yours to own."
            lead="Add a component with the shadcn CLI. The code lands in your project, so nothing is hidden and everything can change."
          >
            <InstallSteps />
          </Chapter>
          <Chapter
            id="showcase"
            n="06"
            title="See them move."
            lead="Six components at their liveliest. Some answer your hands; the rest wait until you point at them or press Play."
          >
            <Showcase />
          </Chapter>
          <Chapter
            id="collection"
            n="07"
            title={`Explore all ${components.length}.`}
            lead="Pick a collection. Every component in it has its own page with live examples, every prop and the code to copy."
          >
            <CollectionCards collections={collectionsOf(source.getPages())} />
          </Chapter>
          <Chapter
            id="faq"
            title="Before you install."
            lead="What to know before you add your first component."
          >
            <Faq />
          </Chapter>
          <section aria-labelledby="closing-title" className="border-t border-border">
            <div className="mx-auto flex w-full max-w-6xl flex-col items-start gap-8 px-6 py-28 sm:py-36">
              <RefuseLine />
              <div className="flex flex-wrap items-center gap-3">
                <Link href="/docs/installation" className={buttonVariants({ size: "lg" })}>
                  Get started
                  <ArrowRight data-icon="inline-end" aria-hidden />
                </Link>
                <Link href="/components" className={buttonVariants({ size: "lg", variant: "outline" })}>
                  Browse components
                </Link>
                <Link href="/text-animations" className={buttonVariants({ size: "lg", variant: "outline" })}>
                  Browse text animations
                </Link>
              </div>
            </div>
          </section>
        </main>

        <SiteFooter />
      </div>
    </AccentProvider>
  );
}
