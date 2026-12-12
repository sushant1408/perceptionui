import { Archive, Clock, Flag } from "lucide-react";
import { Button } from "@/registry/perception/ui/button";
import { ButtonGroup } from "@/registry/perception/ui/button-group";

export default function ButtonGroupDemo() {
  return (
    <ButtonGroup aria-label="Message actions">
      <Button variant="outline" className="pl-2.5">
        <Archive aria-hidden />
        Archive
      </Button>
      <Button variant="outline" className="pl-2.5">
        <Flag aria-hidden />
        Report
      </Button>
      <Button variant="outline" className="pl-2.5">
        <Clock aria-hidden />
        Snooze
      </Button>
    </ButtonGroup>
  );
}
