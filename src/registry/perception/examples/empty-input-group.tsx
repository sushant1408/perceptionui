import { Search } from "lucide-react";
import { Empty, EmptyContent, EmptyDescription, EmptyHeader, EmptyTitle } from "@/registry/perception/ui/empty";
import { InputGroup, InputGroupAddon, InputGroupInput } from "@/registry/perception/ui/input-group";
import { Kbd } from "@/registry/perception/ui/kbd";

export default function EmptyInputGroup() {
  return (
    <Empty>
      <EmptyHeader>
        <EmptyTitle>404: Page not found</EmptyTitle>
        <EmptyDescription>
          This page moved or never existed. Search for what you were looking for, or go back to the <a href="#">home page</a>.
        </EmptyDescription>
      </EmptyHeader>
      <EmptyContent>
        <InputGroup className="w-3/4">
          <InputGroupAddon>
            <Search aria-hidden />
          </InputGroupAddon>
          <InputGroupInput type="search" aria-label="Search the docs" placeholder="Search the docs..." />
          <InputGroupAddon align="inline-end" className="pr-1.5">
            <Kbd aria-label="Shortcut: slash">/</Kbd>
          </InputGroupAddon>
        </InputGroup>
        <EmptyDescription>
          Still stuck? <a href="#">Contact support</a>.
        </EmptyDescription>
      </EmptyContent>
    </Empty>
  );
}
