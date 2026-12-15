import { Button } from "@/registry/perception/ui/button";
import { Kbd } from "@/registry/perception/ui/kbd";
import {
  Sheet,
  SheetClose,
  SheetContent,
  SheetDescription,
  SheetFooter,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/registry/perception/ui/sheet";

const shortcuts = [
  ["Search", "Cmd K"],
  ["New project", "Cmd N"],
  ["Toggle the sidebar", "Cmd B"],
  ["Open settings", "Cmd ,"],
];

export default function SheetNoCloseButton() {
  return (
    <Sheet>
      <SheetTrigger render={<Button variant="outline" />}>Keyboard shortcuts</SheetTrigger>
      <SheetContent showCloseButton={false}>
        <SheetHeader className="pr-6">
          <SheetTitle>Keyboard shortcuts</SheetTitle>
          <SheetDescription>Done closes it, and so do Escape and a swipe to the right.</SheetDescription>
        </SheetHeader>
        <dl className="flex flex-col px-6 text-sm">
          {shortcuts.map(([action, keys]) => (
            <div key={action} className="flex items-center justify-between gap-4 border-b py-2.5 last:border-b-0">
              <dt>{action}</dt>
              <dd>
                <Kbd>{keys}</Kbd>
              </dd>
            </div>
          ))}
        </dl>
        <SheetFooter>
          <SheetClose render={<Button />}>Done</SheetClose>
        </SheetFooter>
      </SheetContent>
    </Sheet>
  );
}
