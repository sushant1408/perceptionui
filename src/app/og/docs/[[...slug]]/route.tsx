import { cardData } from "@/components/og/card-data";
import { renderCard } from "@/components/og/card";
import { source } from "@/lib/source";

// Share images for docs pages live here, outside the docs catch-all, which can't hold image files.
export function generateStaticParams() {
  return source.generateParams();
}

export async function GET(_request: Request, { params }: RouteContext<"/og/docs/[[...slug]]">) {
  const { slug = [] } = await params;
  const page = source.getPage(slug);
  if (!page) return new Response("Not found", { status: 404 });
  return renderCard(cardData(page.slugs, { title: page.data.title, description: page.data.description }));
}
