import { TextReveal } from "@/registry/perception/ui/text-reveal";

export default function TextRevealBlur() {
  return (
    <TextReveal as="h2" effect="blur" className="max-w-xl text-center text-3xl font-semibold tracking-[-0.03em] text-balance sm:text-4xl">
      Components that refuse to be boring.
    </TextReveal>
  );
}
