import { Calendar, Command, House, Inbox, Search, Settings } from "lucide-react";
import {
  Sidebar,
  SidebarContent,
  SidebarGroup,
  SidebarHeader,
  SidebarInset,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarPin,
  SidebarProvider,
  SidebarTrigger,
} from "@/registry/perception/ui/sidebar";

const items = [
  { title: "Home", icon: House },
  { title: "Inbox", icon: Inbox },
  { title: "Calendar", icon: Calendar },
  { title: "Search", icon: Search },
  { title: "Settings", icon: Settings },
];

export default function SidebarFloatingExample() {
  return (
    <SidebarProvider defaultOpen={false}>
      <Sidebar variant="floating" collapsible="peek">
        <SidebarHeader className="flex-row items-center">
          <SidebarMenu className="min-w-0 flex-1">
            <SidebarMenuItem>
              <SidebarMenuButton render={<a href="#" />}>
                <Command aria-hidden />
                <span className="font-medium">Perception Labs</span>
              </SidebarMenuButton>
            </SidebarMenuItem>
          </SidebarMenu>
          <SidebarPin />
        </SidebarHeader>
        <SidebarContent>
          <SidebarGroup>
            <SidebarMenu>
              {items.map((item) => (
                <SidebarMenuItem key={item.title}>
                  <SidebarMenuButton isActive={item.title === "Home"}>
                    <item.icon aria-hidden />
                    <span>{item.title}</span>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              ))}
            </SidebarMenu>
          </SidebarGroup>
        </SidebarContent>
      </Sidebar>
      <SidebarInset>
        <header className="flex h-12 shrink-0 items-center gap-2 px-3">
          <SidebarTrigger />
          <h1 className="text-sm font-medium">Home</h1>
        </header>
        <p className="max-w-prose px-4 text-sm text-muted-foreground">
          Point at the rail, or tab into it, and the sidebar opens over the page without moving it. Keep it open
          with the pin, or with the trigger. On a phone, the trigger opens it as a sheet.
        </p>
      </SidebarInset>
    </SidebarProvider>
  );
}
