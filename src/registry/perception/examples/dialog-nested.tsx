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
  DialogTrigger,
} from "@/registry/perception/ui/dialog";

export default function DialogNested() {
  const [open, setOpen] = useState(false);
  const [confirming, setConfirming] = useState(false);

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger render={<Button variant="outline" />}>Project settings</DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Project settings</DialogTitle>
          <DialogDescription>Design system v3 · 306 files · shared with 8 people.</DialogDescription>
        </DialogHeader>
        <DialogFooter className="sm:justify-between">
          {/* A dialog opened from inside another: the first one steps back until this one closes. */}
          <Dialog open={confirming} onOpenChange={setConfirming}>
            <DialogTrigger render={<Button variant="destructive" />}>Delete project...</DialogTrigger>
            <DialogContent size="sm" showCloseButton={false}>
              <DialogHeader className="pr-0">
                <DialogTitle>Delete &quot;Design system v3&quot;?</DialogTitle>
                <DialogDescription>
                  This permanently deletes the project and its 306 files. This can&apos;t be undone.
                </DialogDescription>
              </DialogHeader>
              <DialogFooter>
                <DialogClose render={<Button variant="ghost" />}>Cancel</DialogClose>
                <Button
                  variant="destructive"
                  onClick={() => {
                    // Close both: each shrinks back into the button that opened it.
                    setConfirming(false);
                    setOpen(false);
                  }}
                >
                  Delete project
                </Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>
          <DialogClose render={<Button />}>Done</DialogClose>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
