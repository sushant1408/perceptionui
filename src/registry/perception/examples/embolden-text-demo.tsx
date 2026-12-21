import { EmboldenText } from "@/registry/perception/ui/embolden-text";

export default function EmboldenTextDemo() {
  return (
    <EmboldenText as="h2" className="max-w-xl text-center text-3xl font-semibold tracking-[-0.03em] text-balance sm:text-4xl">
      Components that refuse to be boring.
    </EmboldenText>
  );
}
