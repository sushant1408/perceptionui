import { TextReveal } from "@/registry/perception/ui/text-reveal";

export default function TextRevealScramble() {
  return (
    <TextReveal
      as="h2"
      effect="scramble"
      className="max-w-xl text-center font-mono text-2xl font-semibold tracking-[-0.03em] text-balance sm:text-3xl"
    >
      Components that refuse to be boring.
    </TextReveal>
  );
}
