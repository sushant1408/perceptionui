import { Moon } from "lucide-react";
import { Alert, AlertAction, AlertDescription, AlertTitle } from "@/registry/perception/ui/alert";
import { Button } from "@/registry/perception/ui/button";

export default function AlertActionExample() {
  return (
    <Alert className="max-w-md">
      <Moon aria-hidden />
      <AlertTitle>Dark mode is ready</AlertTitle>
      <AlertDescription>It follows your system setting, or you can choose one yourself.</AlertDescription>
      <AlertAction>
        <Button size="xs" variant="outline">
          Turn on
        </Button>
      </AlertAction>
    </Alert>
  );
}
