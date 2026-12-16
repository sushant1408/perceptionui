"use client";

import { Button } from "@/registry/perception/ui/button";
import { toast } from "@/registry/perception/ui/toast";

const messages = [
  { title: "Saved" },
  { title: "Comment added", description: "Dana replied on Q3 roadmap." },
  {
    title: "Import finished with warnings",
    description: "1,204 contacts imported. 17 rows were skipped because their email addresses were missing or invalid, and 3 duplicates were merged.",
  },
];

export default function ToastHeights() {
  return (
    <Button
      variant="outline"
      onClick={() => messages.forEach((message, index) => setTimeout(() => toast.add(message), index * 150))}
    >
      Show three toasts
    </Button>
  );
}
