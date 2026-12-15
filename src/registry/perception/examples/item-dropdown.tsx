import { ChevronDown } from "lucide-react";
import { Avatar, AvatarFallback, AvatarImage } from "@/registry/perception/ui/avatar";
import { Button } from "@/registry/perception/ui/button";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/registry/perception/ui/dropdown-menu";
import { Item, ItemContent, ItemDescription, ItemMedia, ItemTitle } from "@/registry/perception/ui/item";

const people = [
  { name: "Mei Tanaka", email: "mei.tanaka@perception-labs.dev", initials: "MT", src: "https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=96&h=96&fit=crop&crop=faces" },
  { name: "Jonas Becker", email: "jonas.becker@perception-labs.dev", initials: "JB", src: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=96&h=96&fit=crop&crop=faces" },
  { name: "Priya Raman", email: "priya.raman@perception-labs.dev", initials: "PR", src: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=96&h=96&fit=crop&crop=faces" },
];

export default function ItemDropdown() {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger render={<Button variant="outline" />}>
        Assign to
        <ChevronDown data-icon="inline-end" aria-hidden />
      </DropdownMenuTrigger>
      <DropdownMenuContent align="start" className="w-72">
        {people.map((person) => (
          <DropdownMenuItem key={person.email} className="h-auto p-0 pointer-coarse:h-auto">
            <Item size="xs" className="w-full flex-nowrap">
              <ItemMedia>
                <Avatar size="sm">
                  <AvatarImage src={person.src} alt="" />
                  <AvatarFallback delay={600}>{person.initials}</AvatarFallback>
                </Avatar>
              </ItemMedia>
              <ItemContent className="gap-0.5">
                <ItemTitle>{person.name}</ItemTitle>
                <ItemDescription className="truncate">{person.email}</ItemDescription>
              </ItemContent>
            </Item>
          </DropdownMenuItem>
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
