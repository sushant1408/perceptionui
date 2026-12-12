"use client";

import { useState, type FormEvent } from "react";
import { Button } from "@/registry/perception/ui/button";
import { ButtonGroup } from "@/registry/perception/ui/button-group";
import { Input } from "@/registry/perception/ui/input";

export default function ButtonGroupInput() {
  const [invited, setInvited] = useState<string | null>(null);

  function invite(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    setInvited(String(new FormData(form).get("email")));
    form.reset();
  }

  return (
    <form onSubmit={invite} className="flex w-full max-w-sm flex-col gap-2">
      <ButtonGroup aria-label="Invite a teammate" className="w-full">
        <Input name="email" type="email" required autoComplete="email" aria-label="Email" placeholder="teammate@company.com" />
        <Button type="submit" variant="outline">
          Invite
        </Button>
      </ButtonGroup>
      <p role="status" className="min-h-5 text-[13px] text-muted-foreground">
        {invited && `Invite sent to ${invited}`}
      </p>
    </form>
  );
}
