"use client";

import { Bot, ChevronDown } from "lucide-react";
import { type FormEvent, useState } from "react";
import { Button } from "@/registry/perception/ui/button";
import { ButtonGroup } from "@/registry/perception/ui/button-group";
import { Field, FieldDescription, FieldLabel } from "@/registry/perception/ui/field";
import { Popover, PopoverContent, PopoverDescription, PopoverHeader, PopoverTitle, PopoverTrigger } from "@/registry/perception/ui/popover";
import { Textarea } from "@/registry/perception/ui/textarea";

export default function ButtonGroupPopover() {
  const [open, setOpen] = useState(false);

  function start(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setOpen(false);
  }

  return (
    <ButtonGroup aria-label="Copilot">
      <Button variant="outline">
        <Bot aria-hidden data-icon="inline-start" />
        Copilot
      </Button>
      <Popover open={open} onOpenChange={setOpen}>
        <PopoverTrigger render={<Button variant="outline" size="icon" aria-label="Start a task" />}>
          <ChevronDown aria-hidden />
        </PopoverTrigger>
        <PopoverContent align="end" className="w-80">
          <PopoverHeader>
            <PopoverTitle>Start a task</PopoverTitle>
            <PopoverDescription>Describe it in a sentence or two. Copilot opens a draft pull request.</PopoverDescription>
          </PopoverHeader>
          <form onSubmit={start} className="flex flex-col gap-3">
            <Field name="task">
              <FieldLabel className="sr-only">Task</FieldLabel>
              <Textarea placeholder="Add a loading state to the export button." />
              <FieldDescription>Cmd+Enter to start.</FieldDescription>
            </Field>
            <Button type="submit" className="self-end">
              Start task
            </Button>
          </form>
        </PopoverContent>
      </Popover>
    </ButtonGroup>
  );
}
