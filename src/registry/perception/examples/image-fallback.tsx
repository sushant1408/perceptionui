import { Image } from "@/registry/perception/ui/image";

export default function ImageFallback() {
  return (
    <Image
      src="https://images.unsplash.com/photo-0000000000000-missing?w=1200&h=800"
      alt="Team offsite in Lisbon"
      ratio={3 / 2}
      className="max-w-sm"
    />
  );
}
