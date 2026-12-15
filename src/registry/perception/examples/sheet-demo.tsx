import { Button } from "@/registry/perception/ui/button";
import { Field, FieldLabel } from "@/registry/perception/ui/field";
import { Input } from "@/registry/perception/ui/input";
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

export default function SheetDemo() {
  return (
    <Sheet>
      <SheetTrigger render={<Button variant="outline" />}>Edit profile</SheetTrigger>
      <SheetContent>
        <SheetHeader>
          <SheetTitle>Edit profile</SheetTitle>
          <SheetDescription>Your name and username are shown on every project you share.</SheetDescription>
        </SheetHeader>
        <div className="flex flex-col gap-4 px-6">
          <Field name="name">
            <FieldLabel>Name</FieldLabel>
            <Input defaultValue="Marcus Thorne-Okonkwo" autoComplete="name" />
          </Field>
          <Field name="username">
            <FieldLabel>Username</FieldLabel>
            <Input defaultValue="marcus.thorne-okonkwo" autoComplete="username" spellCheck={false} />
          </Field>
        </div>
        <SheetFooter>
          <SheetClose render={<Button variant="outline" />}>Cancel</SheetClose>
          <SheetClose render={<Button />}>Save changes</SheetClose>
        </SheetFooter>
      </SheetContent>
    </Sheet>
  );
}
