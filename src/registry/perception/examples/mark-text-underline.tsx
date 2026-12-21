import { MarkText } from "@/registry/perception/ui/mark-text";

export default function MarkTextUnderline() {
  return (
    <MarkText as="h2" className="max-w-xl text-center text-3xl font-semibold tracking-[-0.03em] text-balance sm:text-4xl" markStyle="underline">
      Components that refuse to <mark>be boring.</mark>
    </MarkText>
  );
}
