import { Kbd, KbdGroup } from "@/registry/perception/ui/kbd";

export default function KbdDemo() {
  return (
    <p className="text-sm text-muted-foreground">
      Press{" "}
      <KbdGroup>
        <Kbd>Cmd</Kbd>
        <Kbd>K</Kbd>
      </KbdGroup>{" "}
      to search the docs.
    </p>
  );
}
