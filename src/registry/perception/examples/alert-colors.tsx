import { TriangleAlert } from "lucide-react";
import { Alert, AlertDescription, AlertTitle } from "@/registry/perception/ui/alert";

export default function AlertColors() {
  return (
    <Alert className="max-w-md border-amber-200 bg-amber-50 text-amber-900 dark:border-amber-900 dark:bg-amber-950 dark:text-amber-50">
      <TriangleAlert aria-hidden />
      <AlertTitle>Your trial ends in 3 days</AlertTitle>
      <AlertDescription className="text-amber-800 dark:text-amber-200">
        Add a payment method to keep your projects and their history after January 14.
      </AlertDescription>
    </Alert>
  );
}
