import { PointerText } from "@/registry/perception/ui/pointer-text";

export default function PointerTextRepel() {
  return (
    <PointerText as="h2" effect="repel" className="text-center text-4xl font-semibold tracking-[-0.03em] sm:text-5xl">
      Refuse to be boring.
    </PointerText>
  );
}
