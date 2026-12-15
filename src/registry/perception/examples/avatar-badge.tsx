import { Avatar, AvatarBadge, AvatarFallback, AvatarImage } from "@/registry/perception/ui/avatar";

export default function AvatarBadgeExample() {
  return (
    <Avatar>
      <AvatarImage src="https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=96&h=96&fit=crop&crop=faces" alt="Sam Okafor" />
      <AvatarFallback delay={600}>SO</AvatarFallback>
      <AvatarBadge className="bg-emerald-500">
        <span className="sr-only">Online</span>
      </AvatarBadge>
    </Avatar>
  );
}
