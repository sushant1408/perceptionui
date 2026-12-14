import { Search } from "lucide-react";
import { InputGroup, InputGroupAddon, InputGroupInput } from "@/registry/perception/ui/input-group";
import { Kbd, KbdGroup } from "@/registry/perception/ui/kbd";

export default function InputGroupKbd() {
  return (
    <InputGroup className="max-w-sm">
      <InputGroupAddon>
        <Search aria-hidden />
      </InputGroupAddon>
      <InputGroupInput type="search" aria-label="Search the docs" placeholder="Search the docs..." />
      <InputGroupAddon align="inline-end" className="pr-1.5">
        <KbdGroup aria-label="Shortcut: Command K">
          <Kbd>Cmd</Kbd>
          <Kbd>K</Kbd>
        </KbdGroup>
      </InputGroupAddon>
    </InputGroup>
  );
}
