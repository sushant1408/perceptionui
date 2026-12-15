"use client";

import { useSyncExternalStore, type FormEvent } from "react";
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
import {
  Drawer,
  DrawerClose,
  DrawerContent,
  DrawerDescription,
  DrawerFooter,
  DrawerHeader,
  DrawerTitle,
  DrawerTrigger,
} from "@/registry/perception/ui/drawer";
import { Field, FieldLabel } from "@/registry/perception/ui/field";
import { Input } from "@/registry/perception/ui/input";

const query = "(min-width: 768px)";
const subscribe = (onChange: () => void) => {
  const list = window.matchMedia(query);
  list.addEventListener("change", onChange);
  return () => list.removeEventListener("change", onChange);
};

function ProfileFields({ onSubmit }: { onSubmit: (event: FormEvent<HTMLFormElement>) => void }) {
  return (
    <form id="profile" onSubmit={onSubmit} className="flex flex-col gap-4">
      <Field name="name">
        <FieldLabel>Name</FieldLabel>
        <Input defaultValue="Marcus Thorne-Okonkwo" autoComplete="name" />
      </Field>
      <Field name="username">
        <FieldLabel>Username</FieldLabel>
        <Input defaultValue="marcus.thorne-okonkwo" autoComplete="username" spellCheck={false} />
      </Field>
    </form>
  );
}

/** A Dialog on wide screens and a Drawer on narrow ones, with the same form inside. */
export default function DrawerResponsive() {
  const wide = useSyncExternalStore(subscribe, () => window.matchMedia(query).matches, () => false);
  const save = (event: FormEvent<HTMLFormElement>) => event.preventDefault();

  if (wide) {
    return (
      <Dialog>
        <DialogTrigger render={<Button variant="outline" />}>Edit profile</DialogTrigger>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Edit profile</DialogTitle>
            <DialogDescription>On a wide screen this is a Dialog. Narrow the window to get a Drawer.</DialogDescription>
          </DialogHeader>
          <div className="mt-5">
            <ProfileFields onSubmit={save} />
          </div>
          <DialogFooter>
            <DialogClose render={<Button variant="ghost" />}>Cancel</DialogClose>
            <DialogClose render={<Button type="submit" form="profile" />}>Save changes</DialogClose>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    );
  }

  return (
    <Drawer>
      <DrawerTrigger render={<Button variant="outline" />}>Edit profile</DrawerTrigger>
      <DrawerContent>
        <DrawerHeader>
          <DrawerTitle>Edit profile</DrawerTitle>
          <DrawerDescription>On a narrow screen this is a Drawer. Widen the window to get a Dialog.</DrawerDescription>
        </DrawerHeader>
        <div className="px-4">
          <ProfileFields onSubmit={save} />
        </div>
        <DrawerFooter>
          <DrawerClose render={<Button type="submit" form="profile" />}>Save changes</DrawerClose>
          <DrawerClose render={<Button variant="outline" />}>Cancel</DrawerClose>
        </DrawerFooter>
      </DrawerContent>
    </Drawer>
  );
}
