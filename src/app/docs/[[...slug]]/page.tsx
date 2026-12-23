import { DocsBody, DocsDescription, DocsPage, DocsTitle } from "fumadocs-ui/layouts/docs/page";
import { TOC, TOCProvider } from "fumadocs-ui/layouts/docs/page/slots/toc";
import { createRelativeLink } from "fumadocs-ui/mdx";
import type { Metadata } from "next";
import { cacheLife } from "next/cache";
import { notFound } from "next/navigation";
import { primaryInstallCommand, toCopyMarkdown } from "@/components/docs/copy-markdown";
import { SectionCrumb } from "@/components/docs/section-crumb";
import { CopyPageButton } from "@/components/docs/copy-page";
import { PageActions } from "@/components/favorites/page-actions";
import { InstallCopyButton } from "@/components/docs/package-manager";
import { TOCPopover } from "@/components/docs/toc-popover";
import { getMDXComponents } from "@/components/mdx";
import { ogPath, shareMetadata } from "@/lib/share";
import { docsNeighbours } from "@/lib/page-tree";
import { source } from "@/lib/source";

/**
 * Every docs page is built ahead of time, so its content goes straight into the HTML: a loading
 * boundary here would only hold back content the page already has. The cost is per-link
 * prefetches (each page is a few KB) instead of one shared shell, so navigations wait for the
 * page's own prefetch rather than showing a skeleton.
 */
export const instant = false;

/** Nothing here waits for a request, so an address that isn't a page is a real 404, not a 200 that says so. */
export const ensureStatic = "navigation";

export default async function Page({ params }: PageProps<"/docs/[[...slug]]">) {
  const { slug } = await params;
  const page = source.getPage(slug);
  if (!page) notFound();

  const { body: MDX, toc } = await page.data.load();
  const install = await installCommand(slug);

  return (
    // On narrow screens the heading bar is a breadcrumb trail: Components > Aspect Ratio > Installation.
    <DocsPage
      toc={toc}
      full={page.data.full}
      // Favorites is a sidebar link, not a docs page, so Previous and Next step over it.
      footer={{ items: docsNeighbours(source.getPageTree(), page.url) }}
      slots={{ toc: { provider: TOCProvider, main: TOC, popover: TOCPopover }, breadcrumb: SectionCrumb }}
    >
      {/* On phones the actions move below the title instead of squeezing it. */}
      <div className="flex items-start justify-between gap-4 max-sm:flex-col max-sm:gap-3">
        <DocsTitle>{page.data.title}</DocsTitle>
        <div className="flex shrink-0 flex-wrap items-center gap-2">
          {slug?.[0] === "components" && slug.length === 2 ? <PageActions slug={slug[1]} title={page.data.title} /> : null}
          {install ? <InstallCopyButton command={install} /> : null}
          <CopyPageButton markdown={await copyMarkdown(slug)} />
        </div>
      </div>
      <DocsDescription>{page.data.description}</DocsDescription>
      <DocsBody>
        <MDX components={getMDXComponents({ a: createRelativeLink(source, page) })} />
      </DocsBody>
    </DocsPage>
  );
}

/** The page as self-contained Markdown, built once at build time (it reads the example files). */
async function copyMarkdown(slug: string[] | undefined) {
  "use cache";
  cacheLife("max");
  const page = source.getPage(slug);
  if (!page) return "";
  return toCopyMarkdown(await page.data.getText("processed"), page.data);
}

/** The page's first install command, if it has one, for the header's Copy button. */
async function installCommand(slug: string[] | undefined) {
  "use cache";
  cacheLife("max");
  const page = source.getPage(slug);
  if (!page) return null;
  return primaryInstallCommand(await page.data.getText("raw"));
}

export function generateStaticParams() {
  return source.generateParams();
}

export async function generateMetadata(
  props: PageProps<"/docs/[[...slug]]">,
): Promise<Metadata> {
  const params = await props.params;
  const page = source.getPage(params.slug);
  if (!page) notFound();
  const { title, description } = page.data;
  return {
    title,
    description,
    ...shareMetadata({ path: page.url, title, description, image: ogPath(page.slugs) }),
  };
}
