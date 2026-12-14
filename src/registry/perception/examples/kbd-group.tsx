import { Kbd, KbdGroup } from "@/registry/perception/ui/kbd";

const shortcuts = [
  { action: "Save", keys: ["Cmd", "S"] },
  { action: "Duplicate", keys: ["Cmd", "D"] },
  { action: "Move up", keys: ["Alt", "Up"] },
  { action: "Close", keys: ["Esc"] },
];

export default function KbdGroupExample() {
  return (
    <dl className="grid w-full max-w-56 grid-cols-[1fr_auto] gap-x-6 gap-y-2.5 text-sm">
      {shortcuts.map((shortcut) => (
        <div key={shortcut.action} className="contents">
          <dt className="text-muted-foreground">{shortcut.action}</dt>
          <dd>
            <KbdGroup>
              {shortcut.keys.map((key) => (
                <Kbd key={key}>{key}</Kbd>
              ))}
            </KbdGroup>
          </dd>
        </div>
      ))}
    </dl>
  );
}
