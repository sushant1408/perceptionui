"use client";

import { Button } from "@/registry/perception/ui/button";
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

export default function DialogDestructive() {
  return (
    <Dialog>
      <DialogTrigger render={<Button variant="destructive" />}>Delete project...</DialogTrigger>
      {/* A confirmation has one way out besides its buttons: Esc. Focus starts on Cancel. */}
      <DialogContent size="sm" showCloseButton={false}>
        <DialogHeader className="pr-0">
          <DialogTitle>Delete &quot;Marketing site&quot;?</DialogTitle>
          <DialogDescription>
            This permanently deletes the project and its 112 files. Everyone it&apos;s shared with loses access. This
            can&apos;t be undone.
          </DialogDescription>
        </DialogHeader>
        <DialogFooter>
          <DialogClose render={<Button variant="ghost" />}>Cancel</DialogClose>
          <DialogClose render={<Button variant="destructive" />}>
            Delete project
          </DialogClose>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
