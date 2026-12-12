import { Archive, Clock, Flag } from "lucide-react";
import { Button } from "@/registry/perception/ui/button";
import { ButtonGroup } from "@/registry/perception/ui/button-group";

export default function ButtonGroupDemo() {
  return (
    <ButtonGroup aria-label="Message actions">
      <Button variant="outline">
        <Archive aria-hidden data-icon="inline-start" />
        Archive
      </Button>
      <Button variant="outline">
        <Flag aria-hidden data-icon="inline-start" />
        Report
      </Button>
      <Button variant="outline">
        <Clock aria-hidden data-icon="inline-start" />
        Snooze
      </Button>
    </ButtonGroup>
  );
}
