import { CircleAlert } from "lucide-react";
import { Alert, AlertDescription, AlertTitle } from "@/registry/perception/ui/alert";

export default function AlertDestructive() {
  return (
    <Alert variant="destructive" className="max-w-md">
      <CircleAlert aria-hidden />
      <AlertTitle>Payment failed</AlertTitle>
      <AlertDescription>
        Your card ending in 4242 was declined. Update your payment method by January 14 to keep your Team plan.
      </AlertDescription>
    </Alert>
  );
}
