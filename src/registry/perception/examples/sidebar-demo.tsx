"use client";

import {
  Activity,
  BookOpen,
  ChevronRight,
  ChevronsUpDown,
  Command,
  CreditCard,
  Ellipsis,
  Folder,
  GitBranch,
  Inbox,
  LayoutDashboard,
  LogOut,
  Plus,
  Settings,
  Share2,
  Trash2,
  UserRound,
} from "lucide-react";
import { Avatar, AvatarFallback, AvatarImage } from "@/registry/perception/ui/avatar";
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "@/registry/perception/ui/breadcrumb";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/registry/perception/ui/collapsible";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/registry/perception/ui/dropdown-menu";
import { Separator } from "@/registry/perception/ui/separator";
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupAction,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarInset,
  SidebarMenu,
  SidebarMenuAction,
  SidebarMenuBadge,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarMenuSub,
  SidebarMenuSubButton,
  SidebarMenuSubItem,
  SidebarProvider,
  SidebarRail,
  SidebarTrigger,
} from "@/registry/perception/ui/sidebar";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/registry/perception/ui/table";

const projects = [
  "perception-labs-marketing-site-production",
  "atlas-api",
  "design-tokens",
  "docs",
];

const deployments = [
  { id: "dpl_8f2a", project: "atlas-api", branch: "main", status: "Ready", age: "2m" },
  { id: "dpl_7c91", project: "perception-labs-marketing-site-production", branch: "release/winter-launch", status: "Building", age: "6m" },
  { id: "dpl_6b04", project: "design-tokens", branch: "feat/oklch-ramps", status: "Ready", age: "18m" },
  { id: "dpl_5e77", project: "docs", branch: "main", status: "Ready", age: "41m" },
  { id: "dpl_4d10", project: "atlas-api", branch: "fix/rate-limit-headers", status: "Failed", age: "1h" },
  { id: "dpl_3a62", project: "docs", branch: "docs/sidebar-examples", status: "Ready", age: "2h" },
  { id: "dpl_2f38", project: "design-tokens", branch: "main", status: "Ready", age: "3h" },
  { id: "dpl_1c95", project: "perception-labs-marketing-site-production", branch: "main", status: "Ready", age: "5h" },
  { id: "dpl_0b21", project: "atlas-api", branch: "chore/upgrade-runtime", status: "Ready", age: "8h" },
  { id: "dpl_9e84", project: "docs", branch: "main", status: "Ready", age: "11h" },
  { id: "dpl_8d43", project: "design-tokens", branch: "feat/dark-surfaces", status: "Failed", age: "1d" },
  { id: "dpl_7a16", project: "atlas-api", branch: "main", status: "Ready", age: "1d" },
  { id: "dpl_6f59", project: "docs", branch: "feat/framed-previews", status: "Ready", age: "2d" },
  { id: "dpl_5c02", project: "perception-labs-marketing-site-production", branch: "main", status: "Ready", age: "3d" },
];

const statusColor: Record<string, string> = {
  Ready: "bg-emerald-500",
  Building: "bg-amber-500",
  Failed: "bg-destructive",
};

export default function SidebarDemo() {
  return (
    <SidebarProvider>
      <Sidebar collapsible="icon">
        <SidebarHeader>
          <SidebarMenu>
            <SidebarMenuItem>
              <DropdownMenu>
                <DropdownMenuTrigger render={<SidebarMenuButton size="lg" />}>
                  <span className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-sidebar-primary text-sidebar-primary-foreground">
                    <Command aria-hidden className="size-4" />
                  </span>
                  <span className="grid flex-1 text-left leading-tight">
                    <span className="truncate font-medium">Perception Labs</span>
                    <span className="truncate text-xs text-sidebar-foreground/70">Enterprise</span>
                  </span>
                  <ChevronsUpDown aria-hidden className="ml-auto" />
                </DropdownMenuTrigger>
                <DropdownMenuContent align="start" className="w-56">
                  <DropdownMenuLabel>Workspaces</DropdownMenuLabel>
                  <DropdownMenuItem>Perception Labs</DropdownMenuItem>
                  <DropdownMenuItem>Northwind Studio</DropdownMenuItem>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem>
                    <Plus aria-hidden />
                    Add workspace
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            </SidebarMenuItem>
          </SidebarMenu>
        </SidebarHeader>
        <SidebarContent>
          <SidebarGroup>
            <SidebarGroupLabel>Platform</SidebarGroupLabel>
            <SidebarMenu>
              <SidebarMenuItem>
                <SidebarMenuButton isActive tooltip="Dashboard">
                  <LayoutDashboard aria-hidden />
                  <span>Dashboard</span>
                </SidebarMenuButton>
              </SidebarMenuItem>
              <Collapsible defaultOpen render={<SidebarMenuItem />}>
                <CollapsibleTrigger render={<SidebarMenuButton tooltip="Deployments" />}>
                  <Activity aria-hidden />
                  <span>Deployments</span>
                  <ChevronRight aria-hidden className="ml-auto transition-transform duration-200 in-aria-expanded:rotate-90 motion-reduce:transition-none" />
                </CollapsibleTrigger>
                <CollapsibleContent>
                  <SidebarMenuSub>
                    <SidebarMenuSubItem>
                      <SidebarMenuSubButton href="#" isActive>
                        <span>All deployments</span>
                      </SidebarMenuSubButton>
                    </SidebarMenuSubItem>
                    <SidebarMenuSubItem>
                      <SidebarMenuSubButton href="#">
                        <span>Preview</span>
                      </SidebarMenuSubButton>
                    </SidebarMenuSubItem>
                    <SidebarMenuSubItem>
                      <SidebarMenuSubButton href="#">
                        <span>Production</span>
                      </SidebarMenuSubButton>
                    </SidebarMenuSubItem>
                  </SidebarMenuSub>
                </CollapsibleContent>
              </Collapsible>
              <SidebarMenuItem>
                <SidebarMenuButton tooltip="Inbox">
                  <Inbox aria-hidden />
                  <span>Inbox</span>
                </SidebarMenuButton>
                <SidebarMenuBadge>12</SidebarMenuBadge>
              </SidebarMenuItem>
              <SidebarMenuItem>
                <SidebarMenuButton tooltip="Branches">
                  <GitBranch aria-hidden />
                  <span>Branches</span>
                </SidebarMenuButton>
              </SidebarMenuItem>
              <SidebarMenuItem>
                <SidebarMenuButton tooltip="Docs">
                  <BookOpen aria-hidden />
                  <span>Docs</span>
                </SidebarMenuButton>
              </SidebarMenuItem>
            </SidebarMenu>
          </SidebarGroup>
          <SidebarGroup>
            <SidebarGroupLabel>Projects</SidebarGroupLabel>
            <SidebarGroupAction aria-label="Add project">
              <Plus aria-hidden />
            </SidebarGroupAction>
            <SidebarMenu>
              {projects.map((project) => (
                <SidebarMenuItem key={project}>
                  <SidebarMenuButton tooltip={project}>
                    <Folder aria-hidden />
                    <span>{project}</span>
                  </SidebarMenuButton>
                  <DropdownMenu>
                    <DropdownMenuTrigger render={<SidebarMenuAction showOnHover aria-label={`More for ${project}`} />}>
                      <Ellipsis aria-hidden />
                    </DropdownMenuTrigger>
                    <DropdownMenuContent side="right" align="start" className="w-44">
                      <DropdownMenuItem>
                        <Folder aria-hidden />
                        View project
                      </DropdownMenuItem>
                      <DropdownMenuItem>
                        <Share2 aria-hidden />
                        Share
                      </DropdownMenuItem>
                      <DropdownMenuSeparator />
                      <DropdownMenuItem variant="destructive">
                        <Trash2 aria-hidden />
                        Delete
                      </DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>
                </SidebarMenuItem>
              ))}
            </SidebarMenu>
          </SidebarGroup>
          <SidebarGroup className="mt-auto">
            <SidebarMenu>
              <SidebarMenuItem>
                <SidebarMenuButton size="sm" tooltip="Settings">
                  <Settings aria-hidden />
                  <span>Settings</span>
                </SidebarMenuButton>
              </SidebarMenuItem>
            </SidebarMenu>
          </SidebarGroup>
        </SidebarContent>
        <SidebarFooter>
          <SidebarMenu>
            <SidebarMenuItem>
              <DropdownMenu>
                <DropdownMenuTrigger render={<SidebarMenuButton size="lg" />}>
                  <Avatar className="rounded-lg">
                    <AvatarImage
                      src="https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=96&h=96&fit=crop&crop=faces"
                      alt="Marcus Thorne-Okonkwo"
                    />
                    <AvatarFallback className="rounded-lg">MT</AvatarFallback>
                  </Avatar>
                  <span className="grid flex-1 text-left leading-tight">
                    <span className="truncate font-medium">Marcus Thorne-Okonkwo</span>
                    <span className="truncate text-xs text-sidebar-foreground/70">marcus.thorne-okonkwo@perception-labs.dev</span>
                  </span>
                  <ChevronsUpDown aria-hidden className="ml-auto" />
                </DropdownMenuTrigger>
                <DropdownMenuContent side="right" align="end" className="w-56">
                  <DropdownMenuGroup>
                    <DropdownMenuItem>
                      <UserRound aria-hidden />
                      Account
                    </DropdownMenuItem>
                    <DropdownMenuItem>
                      <CreditCard aria-hidden />
                      Billing
                    </DropdownMenuItem>
                  </DropdownMenuGroup>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem>
                    <LogOut aria-hidden />
                    Log out
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            </SidebarMenuItem>
          </SidebarMenu>
        </SidebarFooter>
        <SidebarRail />
      </Sidebar>
      <SidebarInset>
        <header className="flex h-12 shrink-0 items-center gap-2 border-b border-border px-3">
          <SidebarTrigger />
          <Separator orientation="vertical" className="mr-1 data-[orientation=vertical]:h-4 data-[orientation=vertical]:self-center" />
          <Breadcrumb>
            <BreadcrumbList>
              <BreadcrumbItem className="hidden sm:inline-flex">
                <BreadcrumbLink href="#">Platform</BreadcrumbLink>
              </BreadcrumbItem>
              <BreadcrumbSeparator className="hidden sm:inline-flex" />
              <BreadcrumbItem>
                <BreadcrumbPage>Deployments</BreadcrumbPage>
              </BreadcrumbItem>
            </BreadcrumbList>
          </Breadcrumb>
        </header>
        <div className="min-w-0 flex-1 overflow-auto p-4">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Deployment</TableHead>
                <TableHead>Project</TableHead>
                <TableHead>Branch</TableHead>
                <TableHead>Status</TableHead>
                <TableHead className="text-right">Age</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {deployments.map((deployment) => (
                <TableRow key={deployment.id}>
                  <TableCell className="font-mono text-xs">{deployment.id}</TableCell>
                  <TableCell className="max-w-48 truncate">{deployment.project}</TableCell>
                  <TableCell className="max-w-48 truncate text-muted-foreground">{deployment.branch}</TableCell>
                  <TableCell>
                    <span className="inline-flex items-center gap-2">
                      <span aria-hidden className={`size-2 rounded-full ${statusColor[deployment.status]}`} />
                      {deployment.status}
                    </span>
                  </TableCell>
                  <TableCell className="text-right tabular-nums text-muted-foreground">{deployment.age}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      </SidebarInset>
    </SidebarProvider>
  );
}
