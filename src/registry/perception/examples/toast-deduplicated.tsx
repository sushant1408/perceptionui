"use client";

import { useRef } from "react";
import { Button } from "@/registry/perception/ui/button";
import { toast } from "@/registry/perception/ui/toast";

export default function ToastDeduplicated() {
  const count = useRef(0);

  return (
    <Button
      variant="outline"
      onClick={() => {
        count.current += 1;
        // The same id updates the toast already showing instead of stacking a new one.
        toast.add({
          id: "copied",
          type: "success",
          title: "Link copied",
          description: count.current > 1 ? `Copied ${count.current} times.` : undefined,
        });
      }}
    >
      Copy link
    </Button>
  );
}
