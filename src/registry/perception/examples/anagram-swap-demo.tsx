import { AnagramSwap } from "@/registry/perception/ui/anagram-swap";

export default function AnagramSwapDemo() {
  return (
    <h2 className="max-w-xl text-center text-3xl font-semibold tracking-[-0.03em] text-balance sm:text-4xl">
      Components that refuse to be <AnagramSwap words={["boring.", "ordinary.", "forgettable.", "safe."]} />
    </h2>
  );
}
