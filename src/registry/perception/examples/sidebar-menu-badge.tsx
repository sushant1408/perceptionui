import { Archive, FileText, Inbox, Send, Star } from "lucide-react";
import {
  Sidebar,
  SidebarContent,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarInset,
  SidebarMenu,
  SidebarMenuBadge,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarProvider,
  SidebarTrigger,
} from "@/registry/perception/ui/sidebar";

const folders = [
  { title: "Inbox", icon: Inbox, count: "24" },
  { title: "Starred", icon: Star, count: "3" },
  { title: "Drafts", icon: FileText, count: "128" },
  { title: "Sent", icon: Send },
  { title: "Archive", icon: Archive, count: "1,204" },
];

export default function SidebarMenuBadgeExample() {
  return (
    <SidebarProvider>
      <Sidebar>
        <SidebarContent>
          <SidebarGroup>
            <SidebarGroupLabel>Mail</SidebarGroupLabel>
            <SidebarGroupContent>
              <SidebarMenu>
                {folders.map((folder) => (
                  <SidebarMenuItem key={folder.title}>
                    <SidebarMenuButton isActive={folder.title === "Inbox"}>
                      <folder.icon aria-hidden />
                      <span>{folder.title}</span>
                    </SidebarMenuButton>
                    {folder.count && <SidebarMenuBadge>{folder.count}</SidebarMenuBadge>}
                  </SidebarMenuItem>
                ))}
              </SidebarMenu>
            </SidebarGroupContent>
          </SidebarGroup>
        </SidebarContent>
      </Sidebar>
      <SidebarInset>
        <header className="flex h-12 shrink-0 items-center gap-2 border-b border-border px-3">
          <SidebarTrigger />
          <h1 className="text-sm font-medium">Inbox</h1>
        </header>
      </SidebarInset>
    </SidebarProvider>
  );
}
