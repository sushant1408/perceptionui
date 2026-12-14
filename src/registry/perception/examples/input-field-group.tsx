"use client";

import { useState, type FormEvent } from "react";
import { Button } from "@/registry/perception/ui/button";
import { Field, FieldDescription, FieldGroup, FieldLabel } from "@/registry/perception/ui/field";
import { Input } from "@/registry/perception/ui/input";

export default function InputFieldGroup() {
  const [saved, setSaved] = useState<string | null>(null);

  function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSaved(String(new FormData(event.currentTarget).get("name")));
  }

  return (
    <form onSubmit={save} onReset={() => setSaved(null)} className="w-full max-w-sm">
      <FieldGroup>
        <Field>
          <FieldLabel>Name</FieldLabel>
          <Input name="name" autoComplete="name" required placeholder="Ada Lovelace" />
        </Field>
        <Field>
          <FieldLabel>Email</FieldLabel>
          <Input name="email" type="email" autoComplete="email" required placeholder="ada@example.com" />
          <FieldDescription>We only use it to send your receipts.</FieldDescription>
        </Field>
        <div className="flex items-center gap-2">
          <Button type="reset" variant="outline">
            Reset
          </Button>
          <Button type="submit">Submit</Button>
          <p role="status" className="ml-1 text-[13px] text-muted-foreground">
            {saved && `Saved, ${saved}.`}
          </p>
        </div>
      </FieldGroup>
    </form>
  );
}
