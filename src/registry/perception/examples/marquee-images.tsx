import { Marquee, MarqueeContent, MarqueeFade, MarqueeItem, MarqueePause } from "@/registry/perception/ui/marquee";

const photos = [
  { id: "1618005182384-a83a8bd57fbe", alt: "Soft waves of violet and blue" },
  { id: "1540575467063-178a50c2df87", alt: "An audience seated in a dark conference hall" },
  { id: "1579546929518-9e396f3cc809", alt: "Soft spectrum of pink, orange and blue" },
  { id: "1534528741775-53994a69daeb", alt: "Portrait of a woman lit in violet and blue" },
  { id: "1557672172-298e090bd0f1", alt: "Gradient study in coral and violet" },
];

export default function MarqueeImages() {
  return (
    <Marquee aria-label="Gallery" speed={30} gap={12} className="w-full max-w-2xl">
      <MarqueeFade />
      <MarqueeContent>
        {photos.map(({ id, alt }) => (
          <MarqueeItem key={id}>
            <img
              src={`https://images.unsplash.com/photo-${id}?w=360&h=480&q=80&auto=format&fit=crop`}
              alt={alt}
              width={360}
              height={480}
              className="h-40 w-30 rounded-lg object-cover outline outline-1 -outline-offset-1 outline-black/10 dark:outline-white/10"
            />
          </MarqueeItem>
        ))}
      </MarqueeContent>
      <MarqueePause />
    </Marquee>
  );
}
