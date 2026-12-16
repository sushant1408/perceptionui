import type { ReactNode } from "react";
import { Button } from "@/registry/perception/ui/button";
import { Field, FieldItem, FieldLabel } from "@/registry/perception/ui/field";
import { Switch } from "@/registry/perception/ui/switch";

function Plate({ fig, title, caption, children }: { fig: string; title: string; caption: string; children: ReactNode }) {
  return (
    <figure className="flex flex-col overflow-hidden rounded-2xl bg-card inset-ring inset-ring-foreground/10">
      <div className="relative grid min-h-48 flex-1 place-items-center bg-[radial-gradient(var(--color-border)_1px,transparent_1px)] [background-size:16px_16px] p-8">
        {children}
      </div>
      <figcaption className="flex flex-col gap-1 border-t border-border px-5 py-4">
        <span className="flex items-baseline gap-2 text-sm font-medium">
          <span className="font-mono text-xs text-muted-foreground">fig. {fig}</span>
          {title}
        </span>
        <span className="text-sm text-pretty text-muted-foreground">{caption}</span>
      </figcaption>
    </figure>
  );
}

export function DetailPlates() {
  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
      <Plate fig="1" title="Room for a thumb" caption="The switch is 20px tall. Its target is 44px, so a thumb never misses.">
        <div className="relative">
          <span aria-hidden className="absolute -inset-3 rounded-md border border-dashed border-brand/70" />
          <Field>
            <FieldItem>
              <FieldLabel>
                <Switch defaultChecked />
                Wi-Fi
              </FieldLabel>
            </FieldItem>
          </Field>
        </div>
      </Plate>
      <Plate fig="2" title="A ring that blooms" caption="Tab to it: a 1px outline, then a 2px glow, in 150ms.">
        <Button variant="outline">Tab to me</Button>
      </Plate>
      <Plate fig="3" title="Pressed, not clicked" caption="Press and hold. It gives by 3%, and lets go if you slide away.">
        <Button size="lg">Press and hold</Button>
      </Plate>
      <Plate fig="4" title="Corners that nest" caption="Outer 16px, padding 6px, inner 10px. The gap stays even.">
        <div className="rounded-2xl bg-background p-1.5 inset-ring inset-ring-foreground/10">
          <div className="flex items-center gap-3 rounded-[10px] bg-accent px-4 py-3 text-sm">
            <span className="font-mono text-xs text-muted-foreground">16 - 6 =</span>
            <span className="font-medium tabular-nums">10px</span>
          </div>
        </div>
      </Plate>
    </div>
  );
}
