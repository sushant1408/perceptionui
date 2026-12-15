import { BookOpen, House, Inbox, LifeBuoy, Send } from "lucide-react";
import {
  Sidebar,
  SidebarContent,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarInset,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarProvider,
  SidebarTrigger,
} from "@/registry/perception/ui/sidebar";

const groups = [
  { label: "Application", items: [{ title: "Home", icon: House }, { title: "Inbox", icon: Inbox }] },
  { label: "Help", items: [{ title: "Documentation", icon: BookOpen }, { title: "Support", icon: LifeBuoy }, { title: "Feedback", icon: Send }] },
];

export default function SidebarContentExample() {
  return (
    <SidebarProvider>
      <Sidebar>
        <SidebarContent>
          {groups.map((group) => (
            <SidebarGroup key={group.label}>
              <SidebarGroupLabel>{group.label}</SidebarGroupLabel>
              <SidebarGroupContent>
                <SidebarMenu>
                  {group.items.map((item) => (
                    <SidebarMenuItem key={item.title}>
                      <SidebarMenuButton>
                        <item.icon aria-hidden />
                        <span>{item.title}</span>
                      </SidebarMenuButton>
                    </SidebarMenuItem>
                  ))}
                </SidebarMenu>
              </SidebarGroupContent>
            </SidebarGroup>
          ))}
        </SidebarContent>
      </Sidebar>
      <SidebarInset>
        <header className="flex h-12 shrink-0 items-center gap-2 border-b border-border px-3">
          <SidebarTrigger />
          <h1 className="text-sm font-medium">Home</h1>
        </header>
      </SidebarInset>
    </SidebarProvider>
  );
}
