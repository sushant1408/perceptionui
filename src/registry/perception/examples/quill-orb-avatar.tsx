import { QuillOrb } from "@/registry/perception/ui/quill-orb";

export default function QuillOrbAvatar() {
  return (
    <div className="flex w-full max-w-sm items-start gap-4">
      <QuillOrb className="size-10 shrink-0" accentColor="var(--brand)" />
      <div className="flex flex-col gap-1 text-sm">
        <p className="font-medium">Assistant</p>
        <p className="text-pretty text-muted-foreground">Three people replied. Two can make Thursday, and Sam prefers Friday.</p>
      </div>
    </div>
  );
}
