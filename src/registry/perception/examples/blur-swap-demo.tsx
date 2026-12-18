import { BlurSwap } from "@/registry/perception/ui/blur-swap";

export default function BlurSwapDemo() {
  return (
    <h2 className="max-w-xl text-center text-3xl font-semibold tracking-[-0.03em] text-balance sm:text-4xl">
      Components that refuse to be <BlurSwap words={["boring.", "ordinary.", "forgettable.", "safe."]} />
    </h2>
  );
}
