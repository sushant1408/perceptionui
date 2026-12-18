import { ScrambleText } from "@/registry/perception/ui/scramble-text";

export default function ScrambleTextBinary() {
  return (
    <ScrambleText as="h2" className="max-w-xl text-center font-mono text-2xl font-semibold tracking-[-0.03em] text-balance sm:text-3xl" glyphs="binary">
      Decoding your next idea.
    </ScrambleText>
  );
}
