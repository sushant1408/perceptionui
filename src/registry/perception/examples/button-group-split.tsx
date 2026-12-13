import { Bookmark, ChevronDown, ListPlus, Plus } from "lucide-react";
import { Button } from "@/registry/perception/ui/button";
import { ButtonGroup, ButtonGroupSeparator } from "@/registry/perception/ui/button-group";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/registry/perception/ui/dropdown-menu";

export default function ButtonGroupSplit() {
  // The main action, and a menu of related ones beside it.
  return (
    <ButtonGroup aria-label="Follow">
      <Button>Follow</Button>
      <ButtonGroupSeparator className="bg-primary-foreground/20" />
      <DropdownMenu>
        <DropdownMenuTrigger render={<Button size="icon" aria-label="Add to a list" />}>
          <ChevronDown aria-hidden />
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end">
          <DropdownMenuGroup>
            <DropdownMenuLabel>Add to a list</DropdownMenuLabel>
            <DropdownMenuItem>
              <Bookmark aria-hidden />
              Reading list
            </DropdownMenuItem>
            <DropdownMenuItem>
              <ListPlus aria-hidden />
              Design inspiration
            </DropdownMenuItem>
          </DropdownMenuGroup>
          <DropdownMenuSeparator />
          <DropdownMenuItem>
            <Plus aria-hidden />
            New list...
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
    </ButtonGroup>
  );
}
