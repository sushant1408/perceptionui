import type { Metadata } from "next";
import { SITE } from "@/lib/share";
import { Geist, Geist_Mono } from "next/font/google";
import { RootProvider } from "fumadocs-ui/provider/next";
import { NuqsAdapter } from "nuqs/adapters/next/app";
import { DocsLink } from "@/components/docs/docs-link";
import { DrawerIndent, DrawerIndentBackground, DrawerProvider } from "@/registry/perception/ui/drawer";
import { TooltipProvider } from "@/registry/perception/ui/tooltip";
import { themeScript } from "@/brand/theme";
import { ThemeFollow } from "@/components/site/theme-follow";
import { installScript } from "@/components/docs/install-tabs";
import { sidebarScript } from "@/components/docs/sidebar-script";
import { favoritesScript } from "@/lib/favorites-script";
import { filterScript } from "@/lib/filter-script";
import { searchEntries } from "@/lib/search-entries";
import { SiteSearch } from "@/components/search/site-search";
import { SearchEntriesProvider } from "@/components/search/search-entries-provider";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  metadataBase: new URL("https://perceptionui.dev"),
  title: { default: "PerceptionUI", template: "%s · PerceptionUI" },
  description:
    "Components that refuse to be boring. Copy-paste React components built on Base UI and Tailwind.",
  openGraph: { siteName: SITE.name, type: "website", locale: SITE.locale },
  twitter: { card: "summary_large_image" },
};

export default async function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      data-theme="dark"
      data-scroll-behavior="smooth"
      suppressHydrationWarning
      className={`dark ${geistSans.variable} ${geistMono.variable} h-full data-[docs-sidebar=slim]:[--docs-sidebar:64px]`}
    >
      <head>
        {/* Sets data-theme before first paint so a light-mode visitor never sees a dark flash. */}
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
        {/* Marks <html> when the visitor last picked Manual install, so that tab shows on first paint. */}
        <script dangerouslySetInnerHTML={{ __html: installScript }} />
        {/* Keeps the docs sidebar closed for a visitor who closed it, from the first paint. */}
        <script dangerouslySetInnerHTML={{ __html: sidebarScript }} />
        {/* Fills saved hearts before first paint, so they don't pop in. */}
        <script dangerouslySetInnerHTML={{ __html: favoritesScript }} />
        {/* Keeps a gallery opened with a filter in its address from showing every card first. */}
        <script dangerouslySetInnerHTML={{ __html: filterScript }} />
      </head>
      <body className="min-h-full flex flex-col">
        <SearchEntriesProvider entries={await searchEntries()}>
          {/* Fumadocs' own theme switching is off: data-theme and the pre-paint script stay in charge. */}
          <RootProvider
            theme={{ enabled: false }}
            components={{ Link: DocsLink }}
            search={{ SearchDialog: SiteSearch }}
          >
            <ThemeFollow />
            {/* The page recedes behind any open drawer or sheet, as the components' docs describe. */}
            <DrawerProvider>
              <DrawerIndentBackground />
              <DrawerIndent className="flex flex-1 flex-col">
                <TooltipProvider>
                  <NuqsAdapter>{children}</NuqsAdapter>
                </TooltipProvider>
              </DrawerIndent>
            </DrawerProvider>
          </RootProvider>
        </SearchEntriesProvider>
      </body>
    </html>
  );
}
