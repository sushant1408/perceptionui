import { DocsLayout } from "fumadocs-ui/layouts/docs";
import { SidebarProvider, SidebarTrigger, useSidebar } from "fumadocs-ui/layouts/docs/slots/sidebar";
import { DocsSidebar } from "@/components/docs/docs-sidebar";
import { RecordVisit } from "@/components/search/record-visit";
import { baseOptions } from "@/lib/layout.shared";
import { source } from "@/lib/source";
import { Toaster } from "@/registry/perception/ui/toast";

export default function Layout({ children }: LayoutProps<"/docs">) {
  return (
    <DocsLayout
      tree={source.getPageTree()}
      {...baseOptions()}
      // The sidebar opens and closes by itself (see sidebar-slim). This is the pace of the column it stands in.
      containerProps={{ className: "duration-300 ease-[cubic-bezier(0.32,0.72,0,1)] motion-reduce:duration-0" }}
      sidebar={{ collapsible: false }}
      slots={{ sidebar: { provider: SidebarProvider, root: DocsSidebar, trigger: SidebarTrigger, useSidebar } }}
    >
      {children}
      <RecordVisit />
      <Toaster />
    </DocsLayout>
  );
}
