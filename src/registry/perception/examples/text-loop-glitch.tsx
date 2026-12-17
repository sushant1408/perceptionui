import { TextLoop } from "@/registry/perception/ui/text-loop";

export default function TextLoopGlitch() {
  return (
    <TextLoop as="h2" effect="glitch" className="text-center text-3xl font-semibold tracking-[-0.03em] sm:text-4xl">
      Refuse to be boring.
    </TextLoop>
  );
}
