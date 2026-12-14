import { ArrowUpRight, BadgeCheck, CircleAlert } from "lucide-react";
import { Badge } from "@/registry/perception/ui/badge";

export default function BadgeWithIcon() {
  return (
    <div className="flex flex-wrap items-center justify-center gap-2">
      <Badge variant="secondary">
        <BadgeCheck aria-hidden />
        Verified
      </Badge>
      <Badge variant="destructive">
        <CircleAlert aria-hidden />
        3 errors
      </Badge>
      <Badge variant="outline" render={<a href="https://base-ui.com/react/overview/releases" />} className="hover:bg-accent">
        Release notes
        <ArrowUpRight aria-hidden />
      </Badge>
    </div>
  );
}
