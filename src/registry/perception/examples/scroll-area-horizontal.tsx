import { ScrollArea, ScrollBar } from "@/registry/perception/ui/scroll-area";

const works = [
  { title: "Gradient study in coral and violet", src: "https://images.unsplash.com/photo-1557672172-298e090bd0f1?w=600&h=800&fit=crop" },
  { title: "Soft spectrum", src: "https://images.unsplash.com/photo-1579546929518-9e396f3cc809?w=600&h=800&fit=crop" },
  { title: "Folded light", src: "https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?w=600&h=800&fit=crop" },
  { title: "Evening crowd", src: "https://images.unsplash.com/photo-1540575467063-178a50c2df87?w=600&h=800&fit=crop" },
];

export default function ScrollAreaHorizontal() {
  return (
    <ScrollArea fade="horizontal" aria-label="Artwork" className="w-96 max-w-full rounded-lg border whitespace-nowrap">
      <div className="flex w-max gap-4 p-4">
        {works.map((work) => (
          <figure key={work.title} className="shrink-0">
            <img
              src={work.src}
              alt={work.title}
              width={150}
              height={200}
              className="aspect-[3/4] h-50 w-[150px] rounded-md object-cover outline outline-1 -outline-offset-1 outline-black/10 dark:outline-white/10"
            />
            <figcaption className="max-w-[150px] truncate pt-2 text-xs text-muted-foreground">
              <span className="font-medium text-foreground">{work.title}</span>
              <br />
              Photo from Unsplash
            </figcaption>
          </figure>
        ))}
      </div>
      <ScrollBar orientation="horizontal" />
    </ScrollArea>
  );
}
