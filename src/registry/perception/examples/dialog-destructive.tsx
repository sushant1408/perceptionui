"use client";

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

export default function DialogDestructive() {
  return (
    <Dialog>
      <DialogTrigger className={`${button} text-destructive hover:bg-destructive/10`}>Delete project...</DialogTrigger>
      {/* A confirmation has one way out besides its buttons: Esc. Focus starts on Cancel. */}
      <DialogContent size="sm" showCloseButton={false}>
        <DialogHeader className="pr-0">
          <DialogTitle>Delete “Marketing site”?</DialogTitle>
          <DialogDescription>
            This permanently deletes the project and its 112 files. Everyone it’s shared with loses access. This
            can’t be undone.
          </DialogDescription>
        </DialogHeader>
        <DialogFooter>
          <DialogClose className={`${button} text-foreground hover:bg-accent`}>Cancel</DialogClose>
          <DialogClose className={`${button} bg-destructive/15 text-destructive hover:bg-destructive/25`}>
            Delete project
          </DialogClose>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
