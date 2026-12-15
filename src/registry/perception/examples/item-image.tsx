import { Item, ItemActions, ItemContent, ItemDescription, ItemGroup, ItemMedia, ItemTitle } from "@/registry/perception/ui/item";

const tracks = [
  { title: "Neon Harbor", artist: "Lumen Field", album: "Night Shift", length: "3:42", cover: "https://images.unsplash.com/photo-1470225620780-dba8ba36b745?w=96&h=96&fit=crop" },
  { title: "Slow Tide", artist: "Marrow & Vale", album: "Low Water", length: "4:15", cover: "https://images.unsplash.com/photo-1511379938547-c1f69419868d?w=96&h=96&fit=crop" },
  { title: "Paper Satellites", artist: "The Quiet Orbit", album: "Static Bloom", length: "2:58", cover: "https://images.unsplash.com/photo-1493225457124-a3eb161ffa5f?w=96&h=96&fit=crop" },
];

export default function ItemImage() {
  return (
    <ItemGroup className="w-full max-w-md gap-2">
      {tracks.map((track) => (
        <Item key={track.title} variant="outline" render={<a href="#" />}>
          <ItemMedia variant="image">
            <img src={track.cover} alt="" width={40} height={40} />
          </ItemMedia>
          <ItemContent>
            <ItemTitle className="line-clamp-1">
              {track.title} <span className="text-muted-foreground">- {track.album}</span>
            </ItemTitle>
            <ItemDescription>{track.artist}</ItemDescription>
          </ItemContent>
          <ItemActions className="text-muted-foreground tabular-nums">{track.length}</ItemActions>
        </Item>
      ))}
    </ItemGroup>
  );
}
