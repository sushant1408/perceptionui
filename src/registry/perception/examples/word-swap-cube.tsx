import { WordSwap } from "@/registry/perception/ui/word-swap";

export default function WordSwapCube() {
  return (
    <h2 className="max-w-xl text-center text-3xl font-semibold tracking-[-0.03em] text-balance sm:text-4xl">
      Components that refuse to be <WordSwap effect="cube" words={["boring.", "ordinary.", "forgettable.", "safe."]} />
    </h2>
  );
}
