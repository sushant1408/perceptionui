import { ShieldAlert } from "lucide-react";
import { Button } from "@/registry/perception/ui/button";
import { Item, ItemActions, ItemContent, ItemDescription, ItemMedia, ItemTitle } from "@/registry/perception/ui/item";

export default function ItemIcon() {
  return (
    <Item variant="outline" className="max-w-md">
      <ItemMedia variant="icon">
        <ShieldAlert aria-hidden />
      </ItemMedia>
      <ItemContent>
        <ItemTitle>Security alert</ItemTitle>
        <ItemDescription>A new device signed in to your account. Review it if this wasn&apos;t you.</ItemDescription>
      </ItemContent>
      <ItemActions>
        <Button size="sm" variant="outline">
          Review
        </Button>
      </ItemActions>
    </Item>
  );
}
