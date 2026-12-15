import { Image } from "@/registry/perception/ui/image";

export default function ImageDemo() {
  return (
    <Image
      src="https://images.unsplash.com/photo-1540575467063-178a50c2df87?w=1200&h=800&q=80&auto=format&fit=crop"
      alt="An audience seated in a dark conference hall"
      width={1200}
      height={800}
      className="max-w-md"
    />
  );
}
