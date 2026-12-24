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
      sidebar={{ collapsible: false }}
      slots={{ sidebar: { provider: SidebarProvider, root: DocsSidebar, trigger: SidebarTrigger, useSidebar } }}
    >
      {children}
      <RecordVisit />
      <Toaster />
    </DocsLayout>
  );
}
