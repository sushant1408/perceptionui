import { Separator } from "@/registry/perception/ui/separator";

export default function SeparatorDemo() {
  return (
    <div className="flex w-full max-w-sm flex-col gap-4 text-sm">
      <div className="flex flex-col gap-1">
        <h4 className="font-medium">PerceptionUI</h4>
        <p className="text-muted-foreground">Components built on Base UI, styled with Tailwind.</p>
      </div>
      <Separator />
      <p className="text-pretty text-muted-foreground">
        Copy a component into your project and it becomes yours: read it, change it, ship it.
      </p>
    </div>
  );
}
