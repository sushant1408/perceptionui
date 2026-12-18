import { UnderlineText } from "@/registry/perception/ui/underline-text";

export default function UnderlineTextDemo() {
  return (
    <h2 className="text-center text-4xl font-semibold tracking-[-0.03em] sm:text-5xl">
      <UnderlineText color="var(--brand)">Refuse to be boring.</UnderlineText>
    </h2>
  );
}
