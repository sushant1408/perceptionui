"use client";

import { type FormEvent, useState } from "react";
import { Button } from "@/registry/perception/ui/button";
import { Field, FieldLabel } from "@/registry/perception/ui/field";
import { Popover, PopoverClose, PopoverContent, PopoverDescription, PopoverHeader, PopoverTitle, PopoverTrigger } from "@/registry/perception/ui/popover";
import { Textarea } from "@/registry/perception/ui/textarea";

export default function PopoverForm() {
  const [open, setOpen] = useState(false);
  const [sent, setSent] = useState(false);

  function send(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSent(true);
    setOpen(false);
  }

  return (
    <div className="flex flex-col items-center gap-3">
      <Popover open={open} onOpenChange={setOpen}>
        <PopoverTrigger render={<Button variant="outline" />}>Send feedback</PopoverTrigger>
        <PopoverContent align="start" className="w-80">
          <PopoverHeader>
            <PopoverTitle>Send feedback</PopoverTitle>
            <PopoverDescription>What&apos;s working, and what isn&apos;t? We read every note.</PopoverDescription>
          </PopoverHeader>
          <form onSubmit={send} className="flex flex-col gap-3">
            <Field name="feedback">
              <FieldLabel className="sr-only">Feedback</FieldLabel>
              <Textarea placeholder="The search could find props by name." required />
            </Field>
            <div className="flex justify-end gap-2">
              <PopoverClose render={<Button variant="ghost" />}>Cancel</PopoverClose>
              <Button type="submit">Send</Button>
            </div>
          </form>
        </PopoverContent>
      </Popover>
      <p role="status" className="min-h-5 text-sm text-muted-foreground">
        {sent ? "Thanks, your feedback was sent." : ""}
      </p>
    </div>
  );
}
