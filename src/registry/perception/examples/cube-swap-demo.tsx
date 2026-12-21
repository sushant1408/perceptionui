import { CubeSwap } from "@/registry/perception/ui/cube-swap";

export default function CubeSwapDemo() {
  return (
    <h2 className="max-w-xl text-center text-3xl font-semibold tracking-[-0.03em] text-balance sm:text-4xl">
      Components that refuse to be <CubeSwap words={["boring.", "ordinary.", "forgettable.", "safe."]} />
    </h2>
  );
}
