const lines = Array.from({ length: 14 }, (_, i) => `12:${String(i * 4).padStart(2, "0")}  Deployed build ${4210 + i}`);

function Log({ fade, label }: { fade: string; label: string }) {
  return (
    <div className="flex flex-col gap-2">
      <span className="text-xs text-muted-foreground">{label}</span>
      {/* The fade masks its own element, border and focus ring included, so those live on a wrapper. */}
      <div className="w-48 rounded-lg border outline-1 -outline-offset-1 outline-transparent transition-[outline-color,box-shadow] duration-150 ease-out has-[:focus-visible]:outline-ring has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-ring/20">
        <div
          tabIndex={0}
          role="region"
          aria-label={`Deploy log, ${label}`}
          className={`${fade} h-40 overflow-y-auto p-3 font-mono text-xs outline-none`}
        >
          {lines.map((line) => (
            <p key={line} className="py-0.5 whitespace-nowrap">
              {line}
            </p>
          ))}
        </div>
      </div>
    </div>
  );
}

export default function ScrollFadeEdges() {
  return (
    <div className="flex flex-wrap gap-6">
      <Log fade="scroll-fade-t" label="Top only" />
      <Log fade="scroll-fade-b scroll-fade-16" label="Bottom, 4rem" />
    </div>
  );
}
