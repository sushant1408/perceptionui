const releases = Array.from({ length: 12 }, (_, i) => ({
  version: `v2.${11 - i}.0`,
  note: ["Faster search", "New Sheet sides", "Spinner variants", "Scroll fade", "Drawer snap points", "Hover Card"][i % 6],
}));

export default function ScrollFadeDemo() {
  return (
    <div
      tabIndex={0}
      role="region"
      aria-label="Releases"
      className="scroll-fade h-64 w-64 overflow-y-auto rounded-lg border p-4 outline-none focus-visible:ring-2 focus-visible:ring-ring/20"
    >
      <ul className="flex flex-col gap-3 text-sm">
        {releases.map((release) => (
          <li key={release.version} className="flex items-baseline justify-between gap-4">
            <span className="font-medium tabular-nums">{release.version}</span>
            <span className="truncate text-muted-foreground">{release.note}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}
