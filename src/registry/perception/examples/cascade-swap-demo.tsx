import { CascadeSwap } from "@/registry/perception/ui/cascade-swap";

export default function CascadeSwapDemo() {
  return (
    <h2 className="max-w-xl text-center text-3xl font-semibold tracking-[-0.03em] text-balance sm:text-4xl">
      Components that refuse to be <CascadeSwap words={["boring.", "ordinary.", "forgettable.", "safe."]} />
    </h2>
  );
}
