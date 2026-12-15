import { Fragment } from "react";
import { MessageCircle } from "lucide-react";
import { Avatar, AvatarFallback, AvatarImage } from "@/registry/perception/ui/avatar";
import { Button } from "@/registry/perception/ui/button";
import {
  Item,
  ItemActions,
  ItemContent,
  ItemDescription,
  ItemGroup,
  ItemMedia,
  ItemSeparator,
  ItemTitle,
} from "@/registry/perception/ui/item";

const people = [
  { name: "Mei Tanaka", email: "mei.tanaka@perception-labs.dev", initials: "MT", src: "https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=96&h=96&fit=crop&crop=faces" },
  { name: "Jonas Becker", email: "jonas.becker@perception-labs.dev", initials: "JB", src: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=96&h=96&fit=crop&crop=faces" },
  { name: "Priya Raman", email: "priya.raman@perception-labs.dev", initials: "PR", src: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=96&h=96&fit=crop&crop=faces" },
];

export default function ItemGroupExample() {
  return (
    <ItemGroup className="w-full max-w-md">
      {people.map((person, index) => (
        <Fragment key={person.email}>
          {index > 0 && <ItemSeparator />}
          <Item>
            <ItemMedia>
              <Avatar>
                <AvatarImage src={person.src} alt="" />
                <AvatarFallback delay={600}>{person.initials}</AvatarFallback>
              </Avatar>
            </ItemMedia>
            <ItemContent className="gap-0.5">
              <ItemTitle>{person.name}</ItemTitle>
              <ItemDescription className="truncate">{person.email}</ItemDescription>
            </ItemContent>
            <ItemActions>
              <Button variant="ghost" size="icon-sm" className="rounded-full" aria-label={`Message ${person.name}`}>
                <MessageCircle aria-hidden />
              </Button>
            </ItemActions>
          </Item>
        </Fragment>
      ))}
    </ItemGroup>
  );
}
