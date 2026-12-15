import { Item, ItemContent, ItemDescription, ItemGroup, ItemHeader, ItemTitle } from "@/registry/perception/ui/item";

const kits = [
  { name: "Gradient Mesh", description: "Soft color fields for hero backgrounds.", image: "https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?w=400&h=400&fit=crop" },
  { name: "Liquid Glow", description: "Slow-moving light for empty states.", image: "https://images.unsplash.com/photo-1557672172-298e090bd0f1?w=400&h=400&fit=crop" },
  { name: "Chroma Drift", description: "Bold color for launch pages.", image: "https://images.unsplash.com/photo-1579546929518-9e396f3cc809?w=400&h=400&fit=crop" },
];

export default function ItemHeaderExample() {
  return (
    <ItemGroup className="grid w-full max-w-xl grid-cols-1 gap-4 sm:grid-cols-3">
      {kits.map((kit) => (
        <Item key={kit.name} variant="outline">
          <ItemHeader>
            <img
              src={kit.image}
              alt=""
              width={400}
              height={400}
              className="aspect-square w-full rounded-sm object-cover outline-1 -outline-offset-1 outline-black/10 dark:outline-white/10"
            />
          </ItemHeader>
          <ItemContent>
            <ItemTitle>{kit.name}</ItemTitle>
            <ItemDescription>{kit.description}</ItemDescription>
          </ItemContent>
        </Item>
      ))}
    </ItemGroup>
  );
}
