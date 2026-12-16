"use client";

import { Button } from "@/registry/perception/ui/button";
import { toast } from "@/registry/perception/ui/toast";

export default function ToastDemo() {
  return (
    <Button
      variant="outline"
      onClick={() => {
        const id = toast.add({
          title: "Project archived",
          description: "northwind-web moved to Archive.",
          actionProps: { children: "Undo", onClick: () => toast.close(id) },
        });
      }}
    >
      Archive project
    </Button>
  );
}
