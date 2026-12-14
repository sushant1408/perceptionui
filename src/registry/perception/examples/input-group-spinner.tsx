import { InputGroup, InputGroupAddon, InputGroupInput, InputGroupText } from "@/registry/perception/ui/input-group";
import { Spinner } from "@/registry/perception/ui/spinner";

export default function InputGroupSpinner() {
  return (
    <div className="flex w-full max-w-sm flex-col gap-4">
      <InputGroup>
        <InputGroupInput aria-label="Search" defaultValue="tooltip" />
        <InputGroupAddon align="inline-end">
          <Spinner aria-label="Searching" />
        </InputGroupAddon>
      </InputGroup>
      <InputGroup>
        <InputGroupAddon>
          <Spinner aria-label="Checking" />
        </InputGroupAddon>
        <InputGroupInput aria-label="Username" defaultValue="ada" />
      </InputGroup>
      <InputGroup>
        <InputGroupInput aria-label="Display name" defaultValue="Ada Lovelace" />
        <InputGroupAddon align="inline-end">
          <InputGroupText>Saving...</InputGroupText>
          <Spinner aria-hidden />
        </InputGroupAddon>
      </InputGroup>
      <InputGroup>
        <InputGroupInput aria-label="Project" defaultValue="Perception" disabled />
        <InputGroupAddon align="inline-end">
          <Spinner aria-label="Loading" />
        </InputGroupAddon>
      </InputGroup>
    </div>
  );
}
