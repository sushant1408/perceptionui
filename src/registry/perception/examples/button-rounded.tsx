import { ArrowUp } from "lucide-react";
import { Button } from "@/registry/perception/ui/button";

export default function ButtonRounded() {
  return (
    <div className="flex items-center gap-2">
      <Button size="icon" className="rounded-full" aria-label="Send message">
        <ArrowUp aria-hidden />
      </Button>
      <Button variant="outline" className="rounded-full">
        Follow
      </Button>
    </div>
  );
}
