import { Button } from "@/registry/perception/ui/button";
import { ButtonGroup, ButtonGroupSeparator } from "@/registry/perception/ui/button-group";

export default function ButtonGroupSeparatorDemo() {
  // Filled buttons have no borders to merge, so a separator draws the line between them.
  return (
    <ButtonGroup aria-label="Clipboard">
      <Button variant="secondary" size="sm">
        Copy
      </Button>
      <ButtonGroupSeparator className="bg-foreground/15" />
      <Button variant="secondary" size="sm">
        Paste
      </Button>
    </ButtonGroup>
  );
}
