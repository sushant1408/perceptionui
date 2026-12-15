import { Inbox } from "lucide-react";
import { Item, ItemContent, ItemDescription, ItemMedia, ItemTitle } from "@/registry/perception/ui/item";

const sizes = [
  { size: "default", title: "Default" },
  { size: "sm", title: "Small" },
  { size: "xs", title: "Extra small" },
] as const;

export default function ItemSize() {
  return (
    <div className="flex w-full max-w-md flex-col gap-6">
      {sizes.map(({ size, title }) => (
        <Item key={size} variant="outline" size={size}>
          <ItemMedia variant="icon">
            <Inbox aria-hidden />
          </ItemMedia>
          <ItemContent>
            <ItemTitle>{title}</ItemTitle>
            <ItemDescription>12 unread messages in your inbox.</ItemDescription>
          </ItemContent>
        </Item>
      ))}
    </div>
  );
}
