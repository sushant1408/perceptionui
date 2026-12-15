import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { framedExamples } from "@/components/docs/framed-examples";
import { RegistryExample } from "@/components/docs/registry-index";
import { FrameTheme } from "./frame-theme";

export const metadata: Metadata = { robots: { index: false } };

// Every preview is prerendered from framedExamples, so the page can wait for its params.
export const instant = false;

export function generateStaticParams() {
  return Object.keys(framedExamples).map((name) => ({ name }));
}

/**
 * One example as a whole page, for a framed preview in the docs. Page-sized examples fill it; others
 * sit centered near the top, with room for what opens below them.
 */
export default async function FramedExample({ params }: PageProps<"/preview/[name]">) {
  const { name } = await params;
  if (!(name in framedExamples)) notFound();
  return (
    <div className="flex min-h-dvh flex-col items-center bg-background px-6 pt-16 has-[>[data-slot=sidebar-wrapper]]:p-0">
      <FrameTheme />
      <RegistryExample name={name} />
    </div>
  );
}
