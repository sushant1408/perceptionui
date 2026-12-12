import { DocsBody, DocsDescription, DocsPage, DocsTitle } from "fumadocs-ui/layouts/docs/page";
import { createRelativeLink } from "fumadocs-ui/mdx";
import type { Metadata } from "next";
import { cacheLife } from "next/cache";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { toCopyMarkdown } from "@/components/docs/copy-markdown";
import { CopyPageButton } from "@/components/docs/copy-page";
import { getMDXComponents } from "@/components/mdx";
import { source } from "@/lib/source";

type Params = PageProps<"/docs/[[...slug]]">["params"];

/**
 * The sidebar and nav (the layout) form the shared instant shell; only this page's
 * content depends on the URL, so it reads `params` inside its own Suspense boundary.
 */
export default function Page({ params }: PageProps<"/docs/[[...slug]]">) {
  return (
    <Suspense fallback={<DocsPageSkeleton />}>
      <DocsContent params={params} />
    </Suspense>
  );
}

async function DocsContent({ params }: { params: Params }) {
  const { slug } = await params;
  const page = source.getPage(slug);
  if (!page) notFound();

  const { body: MDX, toc } = await page.data.load();

  return (
    <DocsPage toc={toc} full={page.data.full}>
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

/** Holds the page's shape while content streams in, so nothing shifts when it arrives. */
function DocsPageSkeleton() {
  return (
    <DocsPage>
      <div aria-hidden="true" className="flex flex-col gap-4">
        <div className="h-9 w-56 rounded-md bg-muted" />
        <div className="h-6 w-full max-w-xl rounded-md bg-muted" />
        <div className="mt-6 h-40 w-full rounded-md bg-muted" />
      </div>
    </DocsPage>
  );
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
