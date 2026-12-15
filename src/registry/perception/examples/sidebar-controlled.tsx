"use client";

import { Calendar, House, Inbox } from "lucide-react";
import { useState } from "react";
import { Button } from "@/registry/perception/ui/button";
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
} from "@/registry/perception/ui/sidebar";

const items = [
  { title: "Home", icon: House },
  { title: "Inbox", icon: Inbox },
  { title: "Calendar", icon: Calendar },
];

export default function SidebarControlled() {
  const [open, setOpen] = useState(true);
  return (
    <SidebarProvider open={open} onOpenChange={setOpen}>
      <Sidebar>
        <SidebarContent>
          <SidebarGroup>
            <SidebarGroupLabel>Application</SidebarGroupLabel>
            <SidebarGroupContent>
              <SidebarMenu>
                {items.map((item) => (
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
        </SidebarContent>
      </Sidebar>
      <SidebarInset>
        <div className="flex flex-col items-start gap-3 p-4">
          <p className="text-sm text-muted-foreground">The sidebar is {open ? "open" : "closed"}.</p>
          <Button variant="outline" onClick={() => setOpen(!open)}>
            {open ? "Close sidebar" : "Open sidebar"}
          </Button>
        </div>
      </SidebarInset>
    </SidebarProvider>
  );
}
