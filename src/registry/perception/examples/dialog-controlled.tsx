"use client";

import { useState } from "react";
import { Button } from "@/registry/perception/ui/button";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/registry/perception/ui/dialog";

const changes = [
  "Dialogs grow out of the button that opened them.",
  "Every component installs with one command.",
  "Light mode is here, and it remembers your choice.",
];

export default function DialogControlled() {
  const [open, setOpen] = useState(false);

  return (
    <>
      {/* Not a DialogTrigger: the dialog is opened from code, so it fades in from the centre. */}
      <Button variant="outline" aria-haspopup="dialog" onClick={() => setOpen(true)}>
        What&apos;s new
      </Button>
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent size="sm">
          <DialogHeader>
            <DialogTitle>What&apos;s new</DialogTitle>
            <DialogDescription>Three things changed since you were last here.</DialogDescription>
          </DialogHeader>
          <ul className="mt-4 flex list-disc flex-col gap-2 pl-5 text-sm leading-relaxed marker:text-muted-foreground">
            {changes.map((change) => (
              <li key={change}>{change}</li>
            ))}
          </ul>
          <DialogFooter>
            <DialogClose render={<Button />}>
              Got it
            </DialogClose>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}
