import { Plus } from "lucide-react";
import { Avatar, AvatarFallback, AvatarGroup, AvatarImage } from "@/registry/perception/ui/avatar";
import { Button } from "@/registry/perception/ui/button";
import { Empty, EmptyContent, EmptyDescription, EmptyHeader, EmptyMedia, EmptyTitle } from "@/registry/perception/ui/empty";

const people = [
  { initials: "MT", src: "https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=96&h=96&fit=crop&crop=faces" },
  { initials: "JB", src: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=96&h=96&fit=crop&crop=faces" },
  { initials: "PR", src: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=96&h=96&fit=crop&crop=faces" },
];

export default function EmptyAvatarGroup() {
  return (
    <Empty>
      <EmptyHeader>
        <EmptyMedia>
          <AvatarGroup className="grayscale">
            {people.map((person) => (
              <Avatar key={person.initials} size="lg">
                <AvatarImage src={person.src} alt="" />
                <AvatarFallback delay={600}>{person.initials}</AvatarFallback>
              </Avatar>
            ))}
          </AvatarGroup>
        </EmptyMedia>
        <EmptyTitle>No one else is here yet</EmptyTitle>
        <EmptyDescription>Invite your team to review components and leave comments together.</EmptyDescription>
      </EmptyHeader>
      <EmptyContent>
        <Button size="sm">
          <Plus data-icon="inline-start" aria-hidden />
          Invite members
        </Button>
      </EmptyContent>
    </Empty>
  );
}
