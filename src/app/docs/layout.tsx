import { DocsLayout } from "fumadocs-ui/layouts/docs";
import { SidebarHeading } from "@/components/docs/sidebar-heading";
import { SidebarTabs } from "@/components/docs/sidebar-tabs";
import { RecordVisit } from "@/components/search/record-visit";
import { baseOptions } from "@/lib/layout.shared";
import { source } from "@/lib/source";
import { Toaster } from "@/registry/perception/ui/toast";

export default function Layout({ children }: LayoutProps<"/docs">) {
  return (
    <DocsLayout tree={source.getPageTree()} {...baseOptions()} sidebar={{ banner: <SidebarTabs />, components: { Separator: SidebarHeading } }}>
      {children}
      <RecordVisit />
      <Toaster />
    </DocsLayout>
  );
}
