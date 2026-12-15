import { DocsBody, DocsDescription, DocsPage, DocsTitle } from "fumadocs-ui/layouts/docs/page";
import { TOC, TOCProvider } from "fumadocs-ui/layouts/docs/page/slots/toc";
import { createRelativeLink } from "fumadocs-ui/mdx";
import type { Metadata } from "next";
import { cacheLife } from "next/cache";
import { notFound } from "next/navigation";
import { toCopyMarkdown } from "@/components/docs/copy-markdown";
import { CopyPageButton } from "@/components/docs/copy-page";
import { TOCPopover } from "@/components/docs/toc-popover";
import { getMDXComponents } from "@/components/mdx";
import { source } from "@/lib/source";

/**
 * Every docs page is built ahead of time, so its content goes straight into the HTML: a loading
 * boundary here would only hold back content the page already has. The cost is per-link
 * prefetches (each page is a few KB) instead of one shared shell, so navigations wait for the
 * page's own prefetch rather than showing a skeleton.
 */
export const instant = false;

export default async function Page({ params }: PageProps<"/docs/[[...slug]]">) {
  const { slug } = await params;
  const page = source.getPage(slug);
  if (!page) notFound();

  const { body: MDX, toc } = await page.data.load();

  return (
    // On narrow screens the heading bar is a breadcrumb trail: Components > Aspect Ratio > Installation.
    <DocsPage toc={toc} full={page.data.full} slots={{ toc: { provider: TOCProvider, main: TOC, popover: TOCPopover } }}>
      <div className="flex items-start justify-between gap-4">
        <DocsTitle>{page.data.title}</DocsTitle>
        <CopyPageButton markdown={await copyMarkdown(slug)} />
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

export function generateStaticParams() {
  return source.generateParams();
}

export async function generateMetadata(
  props: PageProps<"/docs/[[...slug]]">,
): Promise<Metadata> {
  const params = await props.params;
  const page = source.getPage(params.slug);
  if (!page) notFound();
  return { title: page.data.title, description: page.data.description };
}
