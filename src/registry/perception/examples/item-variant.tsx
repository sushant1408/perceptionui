import { Button } from "@/registry/perception/ui/button";
import { Item, ItemActions, ItemContent, ItemDescription, ItemTitle } from "@/registry/perception/ui/item";

const variants = [
  { variant: "default", title: "Default", description: "No border or fill, for rows that sit in a group." },
  { variant: "outline", title: "Outline", description: "A border that sets the row apart on its own." },
  { variant: "muted", title: "Muted", description: "A soft fill for a row that should recede." },
] as const;

export default function ItemVariant() {
  return (
    <div className="flex w-full max-w-md flex-col gap-6">
      {variants.map(({ variant, title, description }) => (
        <Item key={variant} variant={variant}>
          <ItemContent>
            <ItemTitle>{title}</ItemTitle>
            <ItemDescription>{description}</ItemDescription>
          </ItemContent>
          <ItemActions>
            <Button variant="outline" size="sm">
              Open
            </Button>
          </ItemActions>
        </Item>
      ))}
    </div>
  );
}
