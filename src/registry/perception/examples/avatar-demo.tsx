import { Avatar, AvatarBadge, AvatarFallback, AvatarGroup, AvatarGroupCount, AvatarImage } from "@/registry/perception/ui/avatar";

const team = [
  { name: "Mei Tanaka", initials: "MT", src: "https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=96&h=96&fit=crop&crop=faces" },
  { name: "Jonas Becker", initials: "JB", src: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=96&h=96&fit=crop&crop=faces" },
  { name: "Priya Raman", initials: "PR", src: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=96&h=96&fit=crop&crop=faces" },
];

export default function AvatarDemo() {
  return (
    <div className="flex flex-wrap items-center gap-8">
      <Avatar className="grayscale">
        <AvatarImage src="https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=96&h=96&fit=crop&crop=faces" alt="Ana Lima" />
        <AvatarFallback delay={600}>AL</AvatarFallback>
      </Avatar>
      <Avatar>
        <AvatarImage src="https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=96&h=96&fit=crop&crop=faces" alt="Sam Okafor" />
        <AvatarFallback delay={600}>SO</AvatarFallback>
        <AvatarBadge className="bg-emerald-500">
          <span className="sr-only">Online</span>
        </AvatarBadge>
      </Avatar>
      <AvatarGroup>
        {team.map((person) => (
          <Avatar key={person.name}>
            <AvatarImage src={person.src} alt={person.name} />
            <AvatarFallback delay={600}>{person.initials}</AvatarFallback>
          </Avatar>
        ))}
        <AvatarGroupCount>
          <span aria-hidden>+3</span>
          <span className="sr-only">and 3 more</span>
        </AvatarGroupCount>
      </AvatarGroup>
    </div>
  );
}
