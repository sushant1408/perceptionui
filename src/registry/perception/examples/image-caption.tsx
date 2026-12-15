import { Image } from "@/registry/perception/ui/image";

export default function ImageCaption() {
  return (
    <figure className="flex w-full max-w-md flex-col gap-2">
      <Image
        src="https://images.unsplash.com/photo-1540575467063-178a50c2df87?w=1200&h=675&q=80&auto=format&fit=crop"
        alt="An audience seated in a dark conference hall"
        ratio={16 / 9}
      />
      <figcaption className="text-[13px] text-muted-foreground">
        A full house for the keynote. Photo from Unsplash.
      </figcaption>
    </figure>
  );
}
