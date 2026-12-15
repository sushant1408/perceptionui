import { AspectRatio } from "@/registry/perception/ui/aspect-ratio";

export default function AspectRatioPortrait() {
  return (
    <div className="w-full max-w-40">
      <AspectRatio ratio={9 / 16} className="rounded-lg">
        <img
          src="https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?w=540&h=960&q=80&auto=format&fit=crop"
          alt="Soft waves of violet and blue"
          width={540}
          height={960}
          className="size-full object-cover outline outline-1 -outline-offset-1 outline-black/10 dark:outline-white/10"
        />
      </AspectRatio>
    </div>
  );
}
