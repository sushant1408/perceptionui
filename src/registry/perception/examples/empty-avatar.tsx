import { Avatar, AvatarFallback, AvatarImage } from "@/registry/perception/ui/avatar";
import { Button } from "@/registry/perception/ui/button";
import { Empty, EmptyContent, EmptyDescription, EmptyHeader, EmptyMedia, EmptyTitle } from "@/registry/perception/ui/empty";

export default function EmptyAvatar() {
  return (
    <Empty>
      <EmptyHeader>
        <EmptyMedia>
          <Avatar size="lg" className="grayscale">
            <AvatarImage src="https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=96&h=96&fit=crop&crop=faces" alt="" />
            <AvatarFallback delay={600}>JB</AvatarFallback>
          </Avatar>
        </EmptyMedia>
        <EmptyTitle>Jonas is offline</EmptyTitle>
        <EmptyDescription>Leave a message and Jonas will see it next time they sign in.</EmptyDescription>
      </EmptyHeader>
      <EmptyContent>
        <Button size="sm">Leave a message</Button>
      </EmptyContent>
    </Empty>
  );
}
