import { CopyButton } from "@/registry/perception/ui/copy-button";
import { InputGroup, InputGroupAddon, InputGroupInput } from "@/registry/perception/ui/input-group";

const key = "pk_live_51Hc9x2PerceptionUI";

export default function CopyButtonInput() {
  return (
    <InputGroup className="max-w-sm">
      <InputGroupInput readOnly value={key} aria-label="API key" className="font-mono" />
      <InputGroupAddon align="inline-end">
        <CopyButton value={key} size="icon-xs" aria-label="Copy API key" />
      </InputGroupAddon>
    </InputGroup>
  );
}
