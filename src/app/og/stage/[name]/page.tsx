import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { RegistryExample } from "@/components/docs/registry-index";
import { source } from "@/lib/source";
import { Toaster } from "@/registry/perception/ui/toast";

export const metadata: Metadata = { robots: { index: false } };

// Every stage is prerendered from the component pages, so the page can wait for its params.
export const instant = false;

const demos = () =>
  source
    .getPages()
    .filter((page) => page.slugs[0] === "components" && page.slugs[1])
    .map((page) => `${page.slugs[1]}-demo`);

export function generateStaticParams() {
  return demos().map((name) => ({ name }));
}

/**
 * One component's demo alone on a bare stage, for `pnpm og:shots` to screenshot into the
 * component's share image. Not linked from anywhere.
 */
export default async function ShareStage({ params }: PageProps<"/og/stage/[name]">) {
  const { name } = await params;
  if (!demos().includes(name)) notFound();
  return (
    // A page-sized demo (Sidebar) fills the stage; everything else sits centered in a column.
    <div
      data-capture
      className="flex h-dvh w-full items-center justify-center overflow-hidden bg-background p-10 has-[[data-slot=sidebar-wrapper]]:items-stretch has-[[data-slot=sidebar-wrapper]]:p-0"
    >
      <div className="flex w-full max-w-md flex-col items-center justify-center gap-3 has-[[data-slot=sidebar-wrapper]]:max-w-none has-[[data-slot=sidebar-wrapper]]:items-stretch">
        <RegistryExample name={name} />
      </div>
      <Toaster />
    </div>
  );
}
