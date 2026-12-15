import { BookOpen, ChevronDown, Folder, LifeBuoy, Plus, Send } from "lucide-react";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/registry/perception/ui/collapsible";
import {
  Sidebar,
  SidebarContent,
  SidebarGroup,
  SidebarGroupAction,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarInset,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarProvider,
  SidebarTrigger,
} from "@/registry/perception/ui/sidebar";

export default function SidebarGroupExample() {
  return (
    <SidebarProvider>
      <Sidebar>
        <SidebarContent>
          <SidebarGroup>
            <SidebarGroupLabel>Projects</SidebarGroupLabel>
            <SidebarGroupAction aria-label="Add project">
              <Plus aria-hidden />
            </SidebarGroupAction>
            <SidebarGroupContent>
              <SidebarMenu>
                {["atlas-api", "design-tokens"].map((project) => (
                  <SidebarMenuItem key={project}>
                    <SidebarMenuButton>
                      <Folder aria-hidden />
                      <span>{project}</span>
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                ))}
              </SidebarMenu>
            </SidebarGroupContent>
          </SidebarGroup>
          <Collapsible defaultOpen render={<SidebarGroup />}>
            <SidebarGroupLabel render={<CollapsibleTrigger />} className="w-full hover:bg-sidebar-accent hover:text-sidebar-accent-foreground">
              Help
              <ChevronDown aria-hidden className="ml-auto transition-transform duration-200 in-aria-expanded:rotate-180 motion-reduce:transition-none" />
            </SidebarGroupLabel>
            <CollapsibleContent>
              <SidebarGroupContent>
                <SidebarMenu>
                  <SidebarMenuItem>
                    <SidebarMenuButton>
                      <BookOpen aria-hidden />
                      <span>Documentation</span>
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                  <SidebarMenuItem>
                    <SidebarMenuButton>
                      <LifeBuoy aria-hidden />
                      <span>Support</span>
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                  <SidebarMenuItem>
                    <SidebarMenuButton>
                      <Send aria-hidden />
                      <span>Feedback</span>
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                </SidebarMenu>
              </SidebarGroupContent>
            </CollapsibleContent>
          </Collapsible>
        </SidebarContent>
      </Sidebar>
      <SidebarInset>
        <header className="flex h-12 shrink-0 items-center gap-2 border-b border-border px-3">
          <SidebarTrigger />
          <h1 className="text-sm font-medium">Projects</h1>
        </header>
      </SidebarInset>
    </SidebarProvider>
  );
}
