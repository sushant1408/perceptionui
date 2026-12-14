import { AtSign, FileCode, Search } from "lucide-react";
import { InputGroup, InputGroupAddon, InputGroupInput, InputGroupText, InputGroupTextarea } from "@/registry/perception/ui/input-group";

export default function InputGroupAlign() {
  return (
    <div className="flex w-full max-w-sm flex-col gap-4">
      <InputGroup>
        <InputGroupAddon align="inline-start">
          <Search aria-hidden />
        </InputGroupAddon>
        <InputGroupInput aria-label="Search" placeholder="inline-start" />
      </InputGroup>
      <InputGroup>
        <InputGroupInput aria-label="Handle" placeholder="inline-end" />
        <InputGroupAddon align="inline-end">
          <AtSign aria-hidden />
        </InputGroupAddon>
      </InputGroup>
      <InputGroup>
        <InputGroupAddon align="block-start">
          <InputGroupText className="text-[13px] pointer-fine:text-[13px]">
            <FileCode aria-hidden />
            notes.md
          </InputGroupText>
        </InputGroupAddon>
        <InputGroupTextarea aria-label="Notes" placeholder="block-start" />
      </InputGroup>
      <InputGroup>
        <InputGroupTextarea aria-label="Summary" placeholder="block-end" />
        <InputGroupAddon align="block-end">
          <InputGroupText className="text-[13px] pointer-fine:text-[13px]">Markdown supported</InputGroupText>
        </InputGroupAddon>
      </InputGroup>
    </div>
  );
}
