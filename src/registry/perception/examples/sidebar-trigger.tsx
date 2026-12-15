"use client";

import { House, Inbox } from "lucide-react";
import { Button } from "@/registry/perception/ui/button";
import {
  Sidebar,
  SidebarContent,
  SidebarGroup,
  SidebarInset,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarProvider,
  SidebarTrigger,
  useSidebar,
} from "@/registry/perception/ui/sidebar";

// A trigger of your own: anything inside the provider can call toggleSidebar.
function CustomTrigger() {
  const { toggleSidebar, open, openMobile, isMobile } = useSidebar();
  // On phones the sidebar is a sheet with its own open state.
  const showing = isMobile ? openMobile : open;
  return (
    <Button variant="outline" size="sm" onClick={toggleSidebar}>
      {showing ? "Hide navigation" : "Show navigation"}
    </Button>
  );
}

export default function SidebarTriggerExample() {
  return (
    <SidebarProvider>
      <Sidebar>
        <SidebarContent>
          <SidebarGroup>
            <SidebarMenu>
              <SidebarMenuItem>
                <SidebarMenuButton isActive>
                  <House aria-hidden />
                  <span>Home</span>
                </SidebarMenuButton>
              </SidebarMenuItem>
              <SidebarMenuItem>
                <SidebarMenuButton>
                  <Inbox aria-hidden />
                  <span>Inbox</span>
                </SidebarMenuButton>
              </SidebarMenuItem>
            </SidebarMenu>
          </SidebarGroup>
        </SidebarContent>
      </Sidebar>
      <SidebarInset>
        <header className="flex h-12 shrink-0 items-center gap-2 border-b border-border px-3">
          <SidebarTrigger />
          <h1 className="text-sm font-medium">Home</h1>
        </header>
        <div className="p-4">
          <CustomTrigger />
        </div>
      </SidebarInset>
    </SidebarProvider>
  );
}
