import { AuroraText } from "@/registry/perception/ui/aurora-text";

export default function AuroraTextDemo() {
  return (
    <AuroraText as="h2" color="var(--brand)" className="text-center text-3xl font-semibold tracking-[-0.03em] sm:text-4xl">
      Refuse to be boring.
    </AuroraText>
  );
}
