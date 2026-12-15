import { Image } from "@/registry/perception/ui/image";

export default function ImageRatio() {
  return (
    <div className="grid w-full max-w-md grid-cols-3 gap-2">
      <Image
        src="https://images.unsplash.com/photo-1557672172-298e090bd0f1?w=600&h=600&q=80&auto=format&fit=crop"
        alt="Gradient study in coral and violet"
        ratio={1}
      />
      <Image
        src="https://images.unsplash.com/photo-1579546929518-9e396f3cc809?w=600&h=600&q=80&auto=format&fit=crop"
        alt="Soft spectrum of pink, orange and blue"
        ratio={1}
      />
      <Image
        src="https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?w=600&h=600&q=80&auto=format&fit=crop"
        alt="Soft waves of violet and blue"
        ratio={1}
      />
    </div>
  );
}
