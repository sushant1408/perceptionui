import { CopyLine } from "./copy-line";

export function InstallSteps() {
  return (
    <ol className="flex flex-col gap-4">
      {[
        { title: "Set up once", text: "npx shadcn@latest init" },
        { title: "Add what you need", text: "npx shadcn@latest add https://perceptionui.dev/r/dialog.json" },
      ].map((step, i) => (
        <li key={step.title} className="flex flex-col gap-3 rounded-2xl bg-card p-5 inset-ring inset-ring-foreground/10">
          <span className="flex items-baseline gap-2 text-sm font-medium">
            <span className="font-mono text-xs text-muted-foreground tabular-nums">{i + 1}</span>
            {step.title}
          </span>
          <CopyLine text={step.text} />
        </li>
      ))}
      <li className="flex flex-col gap-3 rounded-2xl bg-card p-5 inset-ring inset-ring-foreground/10">
        <span className="flex items-baseline gap-2 text-sm font-medium">
          <span className="font-mono text-xs text-muted-foreground tabular-nums">3</span>
          Make it yours
        </span>
        <pre className="overflow-x-auto rounded-lg bg-background p-4 font-mono text-sm leading-relaxed text-muted-foreground inset-ring inset-ring-foreground/10">
          <code>{`import { Dialog, DialogTrigger } from "@/components/ui/dialog";

<Dialog>
  <DialogTrigger>Rename</DialogTrigger>
  {/* the code is in your project: change anything */}
</Dialog>`}</code>
        </pre>
      </li>
    </ol>
  );
}
