"use client";

import { useState } from "react";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/registry/perception/ui/dialog";

const button =
  "inline-flex h-10 items-center justify-center rounded-[10px] px-4 text-sm font-medium whitespace-nowrap select-none touch-manipulation transition-[background-color,scale] duration-150 ease-out active:scale-[0.97] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring pointer-coarse:h-11";

export default function DialogNested() {
  const [open, setOpen] = useState(false);
  const [confirming, setConfirming] = useState(false);

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger className={`${button} text-foreground shadow-[0_0_0_1px_var(--border)] hover:bg-accent`}>
        Project settings
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Project settings</DialogTitle>
          <DialogDescription>Design system v3 · 306 files · shared with 8 people.</DialogDescription>
        </DialogHeader>
        <DialogFooter className="sm:justify-between">
          {/* A dialog opened from inside another: the first one steps back until this one closes. */}
          <Dialog open={confirming} onOpenChange={setConfirming}>
            <DialogTrigger className={`${button} text-destructive hover:bg-destructive/10`}>Delete project...</DialogTrigger>
            <DialogContent size="sm" showCloseButton={false}>
              <DialogHeader className="pr-0">
                <DialogTitle>Delete “Design system v3”?</DialogTitle>
                <DialogDescription>
                  This permanently deletes the project and its 306 files. This can’t be undone.
                </DialogDescription>
              </DialogHeader>
              <DialogFooter>
                <DialogClose className={`${button} text-foreground hover:bg-accent`}>Cancel</DialogClose>
                <button
                  type="button"
                  onClick={() => {
                    // Close both: each shrinks back into the button that opened it.
                    setConfirming(false);
                    setOpen(false);
                  }}
                  className={`${button} bg-destructive/15 text-destructive hover:bg-destructive/25`}
                >
                  Delete project
                </button>
              </DialogFooter>
            </DialogContent>
          </Dialog>
          <DialogClose className={`${button} bg-primary text-primary-foreground hover:bg-primary/90`}>Done</DialogClose>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
