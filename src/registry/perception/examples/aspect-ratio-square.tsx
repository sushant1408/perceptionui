import { AspectRatio } from "@/registry/perception/ui/aspect-ratio";

export default function AspectRatioSquare() {
  return (
    <div className="w-full max-w-48">
      <AspectRatio ratio={1} className="rounded-lg">
        <img
          src="https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=600&h=600&q=80&auto=format&fit=crop&crop=faces"
          alt="Portrait of a woman lit in violet and blue"
          width={600}
          height={600}
          className="size-full object-cover outline outline-1 -outline-offset-1 outline-black/10 dark:outline-white/10"
        />
      </AspectRatio>
    </div>
  );
}
