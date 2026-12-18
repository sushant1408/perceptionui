import { DriftText } from "@/registry/perception/ui/drift-text";

export default function DriftTextCalm() {
  return (
    <DriftText as="p" amplitude={1} turn={0} period={5000} className="max-w-md text-center text-base text-muted-foreground">
      Every interaction builds on the last one, so the page never sits still for long.
    </DriftText>
  );
}
