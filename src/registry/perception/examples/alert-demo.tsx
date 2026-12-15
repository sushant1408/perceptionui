import { Bell, CircleCheck } from "lucide-react";
import { Alert, AlertDescription, AlertTitle } from "@/registry/perception/ui/alert";

export default function AlertDemo() {
  return (
    <div className="flex w-full max-w-md flex-col gap-4">
      <Alert>
        <CircleCheck aria-hidden />
        <AlertTitle>Payment successful</AlertTitle>
        <AlertDescription>
          Your payment of $129.00 to Perception Labs went through. The receipt is on its way to ana.lima@perception-labs.dev.
        </AlertDescription>
      </Alert>
      <Alert>
        <Bell aria-hidden />
        <AlertTitle>Scheduled reports are here</AlertTitle>
        <AlertDescription>Get a summary of your workspace in your inbox every Monday morning.</AlertDescription>
      </Alert>
    </div>
  );
}
