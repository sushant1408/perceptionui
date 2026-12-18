import { MorphSwap } from "@/registry/perception/ui/morph-swap";

export default function MorphSwapDemo() {
  return (
    <h2 className="max-w-xl text-center text-3xl font-semibold tracking-[-0.03em] text-balance sm:text-4xl">
      Components that refuse to be <MorphSwap words={["boring.", "ordinary.", "forgettable.", "safe."]} />
    </h2>
  );
}
