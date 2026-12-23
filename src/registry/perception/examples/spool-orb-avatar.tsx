import { SpoolOrb } from "@/registry/perception/ui/spool-orb";

export default function SpoolOrbAvatar() {
  return (
    <div className="flex w-full max-w-sm items-start gap-4">
      <SpoolOrb className="size-10 shrink-0" accentColor="var(--brand)" />
      <div className="flex flex-col gap-1 text-sm">
        <p className="font-medium">Assistant</p>
        <p className="text-pretty text-muted-foreground">The build passed. One test took nine seconds, so I would look at that first.</p>
      </div>
    </div>
  );
}
