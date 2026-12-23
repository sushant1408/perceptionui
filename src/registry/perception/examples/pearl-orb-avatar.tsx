import { PearlOrb } from "@/registry/perception/ui/pearl-orb";

export default function PearlOrbAvatar() {
  return (
    <div className="flex w-full max-w-sm items-start gap-4">
      <PearlOrb className="size-10 shrink-0" />
      <div className="flex flex-col gap-1 text-sm">
        <p className="font-medium">Assistant</p>
        <p className="text-pretty text-muted-foreground">Your table is booked for seven. I asked for one by the window.</p>
      </div>
    </div>
  );
}
