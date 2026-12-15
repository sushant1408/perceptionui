import { Plus } from "lucide-react";
import { Avatar, AvatarFallback, AvatarGroup, AvatarGroupCount, AvatarImage } from "@/registry/perception/ui/avatar";

const team = [
  { name: "Mei Tanaka", initials: "MT", src: "https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=96&h=96&fit=crop&crop=faces" },
  { name: "Jonas Becker", initials: "JB", src: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=96&h=96&fit=crop&crop=faces" },
  { name: "Priya Raman", initials: "PR", src: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=96&h=96&fit=crop&crop=faces" },
];

export default function AvatarGroupIcon() {
  return (
    <AvatarGroup>
      {team.map((person) => (
        <Avatar key={person.name} size="lg">
          <AvatarImage src={person.src} alt={person.name} />
          <AvatarFallback delay={600}>{person.initials}</AvatarFallback>
        </Avatar>
      ))}
      <AvatarGroupCount>
        <Plus aria-hidden />
        <span className="sr-only">and more</span>
      </AvatarGroupCount>
    </AvatarGroup>
  );
}
