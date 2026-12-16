"use client";

import { Calculator, Calendar, CreditCard, Settings, Smile, User } from "lucide-react";
import { useEffect, useState, useSyncExternalStore } from "react";
import {
  Command,
  CommandDialog,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
  CommandSeparator,
  CommandShortcut,
} from "@/registry/perception/ui/command";
import { Kbd, KbdGroup } from "@/registry/perception/ui/kbd";

const subscribe = () => () => {};
const onApple = () => /mac|iphone|ipad/i.test(navigator.userAgent);

export default function CommandDialogExample() {
  const [open, setOpen] = useState(false);
  // The server can't know the platform, so it renders Cmd; the browser swaps in Ctrl off Apple devices.
  const apple = useSyncExternalStore(subscribe, onApple, () => true);
  const mod = apple ? "Cmd" : "Ctrl";

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key.toLowerCase() === "k" && (event.metaKey || event.ctrlKey)) {
        event.preventDefault();
        setOpen((was) => !was);
      }
    };
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, []);

  const run = () => setOpen(false);

  return (
    <>
      <p className="text-sm text-muted-foreground">
        Press{" "}
        <KbdGroup>
          <Kbd>{mod}</Kbd>
          <Kbd>K</Kbd>
        </KbdGroup>{" "}
        to open the palette.
      </p>
      <CommandDialog open={open} onOpenChange={setOpen}>
        <Command>
          <CommandInput placeholder="Type a command or search..." />
          <CommandList>
            <CommandEmpty>No results found.</CommandEmpty>
            <CommandGroup heading="Suggestions">
              <CommandItem onSelect={run}>
                <Calendar aria-hidden /> Calendar
              </CommandItem>
              <CommandItem onSelect={run}>
                <Smile aria-hidden /> Search emoji
              </CommandItem>
              <CommandItem onSelect={run}>
                <Calculator aria-hidden /> Calculator
              </CommandItem>
            </CommandGroup>
            <CommandSeparator />
            <CommandGroup heading="Settings">
              <CommandItem onSelect={run}>
                <User aria-hidden /> Profile <CommandShortcut>{mod} P</CommandShortcut>
              </CommandItem>
              <CommandItem onSelect={run}>
                <CreditCard aria-hidden /> Billing <CommandShortcut>{mod} B</CommandShortcut>
              </CommandItem>
              <CommandItem onSelect={run}>
                <Settings aria-hidden /> Settings <CommandShortcut>{mod} S</CommandShortcut>
              </CommandItem>
            </CommandGroup>
          </CommandList>
        </Command>
      </CommandDialog>
    </>
  );
}
