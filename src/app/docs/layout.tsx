import { DocsLayout } from "fumadocs-ui/layouts/docs";
import { SidebarTabs } from "@/components/docs/sidebar-tabs";
import { baseOptions } from "@/lib/layout.shared";
import { source } from "@/lib/source";
import { Toaster } from "@/registry/perception/ui/toast";

export default function Layout({ children }: LayoutProps<"/docs">) {
  return (
    <DocsLayout tree={source.getPageTree()} {...baseOptions()} sidebar={{ banner: <SidebarTabs /> }}>
      {children}
      <Toaster />
    </DocsLayout>
  );
}
