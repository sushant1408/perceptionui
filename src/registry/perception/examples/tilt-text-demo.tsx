import { TiltText } from "@/registry/perception/ui/tilt-text";

export default function TiltTextDemo() {
  return (
    <TiltText as="h2" color="var(--brand)" className="text-center text-4xl font-semibold tracking-[-0.03em] sm:text-5xl">
      Refuse to be boring.
    </TiltText>
  );
}
