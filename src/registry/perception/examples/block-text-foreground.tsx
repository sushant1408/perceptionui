import { BlockText } from "@/registry/perception/ui/block-text";

export default function BlockTextForeground() {
  return (
    <BlockText as="h2" className="max-w-xl text-center text-3xl font-semibold tracking-[-0.03em] text-balance sm:text-4xl" color="var(--foreground)">
      Components that refuse to be boring.
    </BlockText>
  );
}
