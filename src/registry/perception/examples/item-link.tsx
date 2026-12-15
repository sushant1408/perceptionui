import { ChevronRight, ExternalLink } from "lucide-react";
import { Item, ItemActions, ItemContent, ItemDescription, ItemTitle } from "@/registry/perception/ui/item";

export default function ItemLink() {
  return (
    <div className="flex w-full max-w-md flex-col gap-4">
      <Item render={<a href="#" />}>
        <ItemContent>
          <ItemTitle>Visit the docs</ItemTitle>
          <ItemDescription>Guides for every component, with live examples.</ItemDescription>
        </ItemContent>
        <ItemActions>
          <ChevronRight className="size-4" aria-hidden />
        </ItemActions>
      </Item>
      <Item variant="outline" render={<a href="https://base-ui.com" target="_blank" rel="noopener noreferrer" />}>
        <ItemContent>
          <ItemTitle>Base UI</ItemTitle>
          <ItemDescription>The unstyled primitives these components are built on.</ItemDescription>
        </ItemContent>
        <ItemActions>
          <ExternalLink className="size-4" aria-hidden />
          <span className="sr-only">(opens in a new tab)</span>
        </ItemActions>
      </Item>
    </div>
  );
}
