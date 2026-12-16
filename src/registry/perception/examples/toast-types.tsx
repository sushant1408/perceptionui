"use client";

import { Button } from "@/registry/perception/ui/button";
import { toast } from "@/registry/perception/ui/toast";

export default function ToastTypes() {
  return (
    <div className="flex flex-wrap justify-center gap-2">
      <Button variant="outline" onClick={() => toast.add({ title: "Event created", description: "Monday, January 3 at 9:00." })}>
        Default
      </Button>
      <Button variant="outline" onClick={() => toast.add({ type: "success", title: "Changes saved" })}>
        Success
      </Button>
      <Button variant="outline" onClick={() => toast.add({ type: "info", title: "A new version is available" })}>
        Info
      </Button>
      <Button variant="outline" onClick={() => toast.add({ type: "warning", title: "Your trial ends in 3 days" })}>
        Warning
      </Button>
      <Button
        variant="outline"
        onClick={() => toast.add({ type: "error", title: "Could not save", description: "Check your connection and try again." })}
      >
        Error
      </Button>
    </div>
  );
}
