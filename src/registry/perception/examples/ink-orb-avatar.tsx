import { InkOrb } from "@/registry/perception/ui/ink-orb";

export default function InkOrbAvatar() {
  return (
    <div className="flex w-full max-w-sm items-start gap-4">
      <InkOrb className="size-10 shrink-0" />
      <div className="flex flex-col gap-1 text-sm">
        <p className="font-medium">Assistant</p>
        <p className="text-pretty text-muted-foreground">I read all four reports. They agree on the budget and split on the date.</p>
      </div>
    </div>
  );
}
