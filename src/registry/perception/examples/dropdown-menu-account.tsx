import { ChevronsUpDown, CreditCard, LogOut, Settings, Sparkles, User } from "lucide-react";
import { Button } from "@/registry/perception/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/registry/perception/ui/dropdown-menu";

export default function DropdownMenuAccount() {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger render={<Button variant="ghost" className="h-auto w-56 justify-start gap-3 px-2 py-1.5 text-left" />}>
        <span aria-hidden className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-secondary text-xs font-medium">
          SR
        </span>
        <span className="flex min-w-0 flex-1 flex-col">
          <span className="truncate text-sm font-medium">Sam Rivera</span>
          <span className="truncate text-xs font-normal text-muted-foreground">sam@perception.dev</span>
        </span>
        <ChevronsUpDown aria-hidden className="text-muted-foreground" />
      </DropdownMenuTrigger>
      <DropdownMenuContent className="w-(--anchor-width)">
        <DropdownMenuGroup>
          <DropdownMenuLabel className="flex flex-col gap-0.5 text-foreground">
            <span className="truncate text-sm font-medium">Sam Rivera</span>
            <span className="truncate text-xs text-muted-foreground">sam@perception.dev</span>
          </DropdownMenuLabel>
        </DropdownMenuGroup>
        <DropdownMenuSeparator />
        <DropdownMenuItem>
          <Sparkles aria-hidden />
          Upgrade to Pro
        </DropdownMenuItem>
        <DropdownMenuSeparator />
        <DropdownMenuGroup>
          <DropdownMenuItem>
            <User aria-hidden />
            Account
          </DropdownMenuItem>
          <DropdownMenuItem>
            <CreditCard aria-hidden />
            Billing
          </DropdownMenuItem>
          <DropdownMenuItem>
            <Settings aria-hidden />
            Settings
          </DropdownMenuItem>
        </DropdownMenuGroup>
        <DropdownMenuSeparator />
        <DropdownMenuItem>
          <LogOut aria-hidden />
          Log out
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
