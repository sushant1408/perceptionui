"use client";

import { Button } from "@/registry/perception/ui/button";
import { toast } from "@/registry/perception/ui/toast";

export default function ToastAction() {
  return (
    <Button
      variant="outline"
      onClick={() => {
        const id = toast.add({
          title: "Invite sent to dana@northwind.dev",
          actionProps: {
            children: "View",
            onClick: () => {
              toast.close(id);
              toast.add({ type: "info", title: "Opening invites..." });
            },
          },
        });
      }}
    >
      Send invite
    </Button>
  );
}
