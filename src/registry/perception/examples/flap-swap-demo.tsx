import { FlapSwap } from "@/registry/perception/ui/flap-swap";

export default function FlapSwapDemo() {
  return (
    <h2 className="max-w-xl text-center text-3xl font-semibold tracking-[-0.03em] text-balance sm:text-4xl">
      Components that refuse to be <FlapSwap words={["boring.", "ordinary.", "forgettable.", "safe."]} />
    </h2>
  );
}
