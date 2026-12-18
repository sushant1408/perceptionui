import { MarkText } from "@/registry/perception/ui/mark-text";

export default function MarkTextStrike() {
  return (
    <MarkText as="h2" className="max-w-xl text-center text-3xl font-semibold tracking-[-0.03em] text-balance sm:text-4xl" markStyle="strike">
      Components that refuse to be <mark>boring</mark> forgettable.
    </MarkText>
  );
}
