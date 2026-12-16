"use client";

import { Button } from "@/registry/perception/ui/button";
import { createToastManager, Toaster } from "@/registry/perception/ui/toast";

// Its own manager and Toaster, so only these toasts are colored.
const toasts = createToastManager();

export default function ToastRichColors() {
  return (
    <div className="flex flex-wrap justify-center gap-2">
      <Button variant="outline" onClick={() => toasts.add({ type: "success", title: "Payment received", description: "Invoice #1042 is paid." })}>
        Success
      </Button>
      <Button variant="outline" onClick={() => toasts.add({ type: "info", title: "Maintenance on Sunday", description: "Expect 10 minutes of downtime." })}>
        Info
      </Button>
      <Button variant="outline" onClick={() => toasts.add({ type: "warning", title: "Storage almost full", description: "You have used 92% of 10 GB." })}>
        Warning
      </Button>
      <Button variant="outline" onClick={() => toasts.add({ type: "error", title: "Payment failed", description: "Your card was declined." })}>
        Error
      </Button>
      <Toaster toastManager={toasts} richColors />
    </div>
  );
}
