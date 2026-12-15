import { Plus } from "lucide-react";
import { Avatar, AvatarBadge, AvatarFallback, AvatarImage } from "@/registry/perception/ui/avatar";

export default function AvatarBadgeIcon() {
  return (
    <Avatar size="lg">
      <AvatarImage src="https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=96&h=96&fit=crop&crop=faces" alt="Priya Raman" />
      <AvatarFallback delay={600}>PR</AvatarFallback>
      <AvatarBadge>
        <Plus aria-hidden strokeWidth={3} />
        <span className="sr-only">Not following yet</span>
      </AvatarBadge>
    </Avatar>
  );
}
