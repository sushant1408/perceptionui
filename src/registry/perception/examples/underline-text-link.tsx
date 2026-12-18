import { UnderlineText } from "@/registry/perception/ui/underline-text";

export default function UnderlineTextLink() {
  return (
    <p className="max-w-sm text-center text-lg text-pretty text-muted-foreground">
      Read the{" "}
      <UnderlineText as="a" href="#" color="var(--brand)" thickness={2} className="text-foreground">
        full changelog
      </UnderlineText>{" "}
      before you upgrade.
    </p>
  );
}
