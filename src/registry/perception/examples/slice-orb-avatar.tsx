import { SliceOrb } from "@/registry/perception/ui/slice-orb";

export default function SliceOrbAvatar() {
  return (
    <div className="flex w-full max-w-sm items-start gap-4">
      <SliceOrb className="size-10 shrink-0" />
      <div className="flex flex-col gap-1 text-sm">
        <p className="font-medium">Assistant</p>
        <p className="text-pretty text-muted-foreground">Your timer is set for twelve minutes. I will chime twice.</p>
      </div>
    </div>
  );
}
