import { CircleCheck } from "lucide-react";
import { Alert, AlertDescription, AlertTitle } from "@/registry/perception/ui/alert";

export default function AlertBasic() {
  return (
    <Alert className="max-w-md">
      <CircleCheck aria-hidden />
      <AlertTitle>Your changes were saved</AlertTitle>
      <AlertDescription>Everyone in the workspace sees the new project name from now on.</AlertDescription>
    </Alert>
  );
}
