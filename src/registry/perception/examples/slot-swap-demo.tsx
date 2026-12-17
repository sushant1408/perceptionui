import { SlotSwap } from "@/registry/perception/ui/slot-swap";

export default function SlotSwapDemo() {
  return (
    <h2 className="max-w-xl text-center text-3xl font-semibold tracking-[-0.03em] text-balance sm:text-4xl">
      Components that refuse to be <SlotSwap words={["boring.", "ordinary.", "forgettable.", "safe."]} />
    </h2>
  );
}
