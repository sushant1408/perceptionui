const releases = Array.from({ length: 12 }, (_, i) => ({
  version: `v2.${11 - i}.0`,
  note: ["Faster search", "New Sheet sides", "Spinner variants", "Scroll fade", "Drawer snap points", "Hover Card"][i % 6],
}));

export default function ScrollFadeDemo() {
  return (
    // The fade masks its own element, border and focus ring included, so those live on a wrapper.
    <div className="w-64 rounded-lg border outline-1 -outline-offset-1 outline-transparent transition-[outline-color,box-shadow] duration-150 ease-out has-[:focus-visible]:outline-ring has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-ring/20">
      <div tabIndex={0} role="region" aria-label="Releases" className="scroll-fade h-64 overflow-y-auto p-4 outline-none">
        <ul className="flex flex-col gap-3 text-sm">
          {releases.map((release) => (
            <li key={release.version} className="flex items-baseline justify-between gap-4">
              <span className="font-medium tabular-nums">{release.version}</span>
              <span className="truncate text-muted-foreground">{release.note}</span>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
