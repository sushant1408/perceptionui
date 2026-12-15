"use client";

import { useState, type FormEvent } from "react";
import { Button } from "@/registry/perception/ui/button";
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

const people = ["Ana Lima", "Marcus Thorne-Okonkwo", "Priya Raman"];

export default function DrawerNested() {
  const [invited, setInvited] = useState<string[]>([]);
  const [open, setOpen] = useState(false);

  function invite(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const email = String(new FormData(event.currentTarget).get("email") ?? "").trim();
    if (email) setInvited([...invited, email]);
    setOpen(false);
  }

  return (
    <Drawer>
      <DrawerTrigger render={<Button variant="outline" />}>Share project</DrawerTrigger>
      <DrawerContent>
        <DrawerHeader>
          <DrawerTitle>Share &quot;Perception Design System: Tokens, Components and Docs&quot;</DrawerTitle>
          <DrawerDescription>{people.length + invited.length} people can open it.</DrawerDescription>
        </DrawerHeader>
        <ul className="flex flex-col px-4 text-sm">
          {[...people, ...invited].map((person) => (
            <li key={person} className="truncate border-b py-2.5 last:border-b-0">
              {person}
            </li>
          ))}
        </ul>
        <DrawerFooter>
          <Drawer open={open} onOpenChange={setOpen}>
            <DrawerTrigger render={<Button />}>Invite someone</DrawerTrigger>
            <DrawerContent>
              <DrawerHeader>
                <DrawerTitle>Invite someone</DrawerTitle>
                <DrawerDescription>The drawer behind steps back until this one closes.</DrawerDescription>
              </DrawerHeader>
              <form onSubmit={invite} className="flex flex-col gap-4 px-4">
                <Field name="email">
                  <FieldLabel>Email</FieldLabel>
                  <Input type="email" autoComplete="off" placeholder="name@company.com" />
                </Field>
                <Button type="submit">Send invite</Button>
              </form>
              <DrawerFooter>
                <DrawerClose render={<Button variant="outline" />}>Back</DrawerClose>
              </DrawerFooter>
            </DrawerContent>
          </Drawer>
          <DrawerClose render={<Button variant="outline" />}>Done</DrawerClose>
        </DrawerFooter>
      </DrawerContent>
    </Drawer>
  );
}
