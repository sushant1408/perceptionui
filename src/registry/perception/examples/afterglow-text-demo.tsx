import { AfterglowText } from "@/registry/perception/ui/afterglow-text";

export default function AfterglowTextDemo() {
  return (
    <AfterglowText as="h2" className="max-w-xl text-center text-3xl font-semibold tracking-[-0.03em] text-balance sm:text-4xl" color="var(--brand)">
      Components that refuse to be boring.
    </AfterglowText>
  );
}
