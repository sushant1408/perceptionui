import { BadgeCheck, ChevronRight } from "lucide-react";
import { Button } from "@/registry/perception/ui/button";
import { Item, ItemActions, ItemContent, ItemDescription, ItemMedia, ItemTitle } from "@/registry/perception/ui/item";

export default function ItemDemo() {
  return (
    <div className="flex w-full max-w-md flex-col gap-6">
      <Item variant="outline">
        <ItemContent>
          <ItemTitle>New sign-in from Lisbon</ItemTitle>
          <ItemDescription>Chrome on Windows signed in at 9:41. Was this you?</ItemDescription>
        </ItemContent>
        <ItemActions>
          <Button variant="outline" size="sm">
            Review
          </Button>
        </ItemActions>
      </Item>
      <Item variant="outline" size="sm" render={<a href="#" />}>
        <ItemMedia>
          <BadgeCheck className="size-5" aria-hidden />
        </ItemMedia>
        <ItemContent>
          <ItemTitle>Your profile has been verified.</ItemTitle>
        </ItemContent>
        <ItemActions>
          <ChevronRight className="size-4" aria-hidden />
        </ItemActions>
      </Item>
    </div>
  );
}
