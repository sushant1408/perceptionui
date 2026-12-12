import { ArrowUpRight } from "lucide-react";
import { Button } from "@/registry/perception/ui/button";

export default function ButtonLink() {
  return (
    <Button
      render={<a href="https://base-ui.com/react/components/button" target="_blank" rel="noreferrer" />}
      nativeButton={false}
      variant="outline"
      className="pr-2.5"
    >
      Base UI&apos;s Button docs
      <ArrowUpRight aria-hidden />
    </Button>
  );
}
