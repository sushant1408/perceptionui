"use client";

import { useState, type FormEvent } from "react";
import { Button } from "@/registry/perception/ui/button";
import { Textarea } from "@/registry/perception/ui/textarea";

export default function TextareaButton() {
  const [sent, setSent] = useState(false);

  function send(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    if (!String(new FormData(form).get("message") ?? "").trim()) return;
    setSent(true);
    form.reset();
  }

  return (
    <form onSubmit={send} className="flex w-full max-w-sm flex-col gap-2">
      <Textarea name="message" aria-label="Message" placeholder="Type your message here." onChange={() => setSent(false)} />
      <Button type="submit">{sent ? "Message sent" : "Send message"}</Button>
    </form>
  );
}
