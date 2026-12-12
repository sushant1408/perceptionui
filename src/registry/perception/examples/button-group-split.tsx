import { Plus } from "lucide-react";
import { Button } from "@/registry/perception/ui/button";
import { ButtonGroup, ButtonGroupSeparator } from "@/registry/perception/ui/button-group";

export default function ButtonGroupSplit() {
  // The main action and a related one, side by side. Pair the second button with a
  // dropdown menu to offer more options.
  return (
    <ButtonGroup aria-label="Follow">
      <Button>Follow</Button>
      <ButtonGroupSeparator className="bg-primary-foreground/20" />
      <Button size="icon" aria-label="Add to a list">
        <Plus aria-hidden />
      </Button>
    </ButtonGroup>
  );
}
