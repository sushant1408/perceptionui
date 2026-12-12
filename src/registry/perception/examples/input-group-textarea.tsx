"use client";

import { ArrowUp } from "lucide-react";
import { useState, type FormEvent } from "react";
import { InputGroup, InputGroupAddon, InputGroupButton, InputGroupTextarea } from "@/registry/perception/ui/input-group";

const MAX = 500;

export default function InputGroupTextareaExample() {
  const [message, setMessage] = useState("");
  const [sent, setSent] = useState(0);

  function send(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!message.trim()) return;
    setSent((n) => n + 1);
    setMessage("");
  }

  return (
    <form onSubmit={send} className="w-full max-w-sm">
      <InputGroup>
        <InputGroupTextarea
          aria-label="Message"
          placeholder="Ask about a component"
          maxLength={MAX}
          value={message}
          onChange={(event) => setMessage(event.target.value)}
        />
        <InputGroupAddon align="block-end">
          <span className="text-[13px] tabular-nums">{sent ? `${sent} sent` : `${message.length}/${MAX}`}</span>
          <InputGroupButton type="submit" size="icon-xs" variant="default" aria-label="Send" disabled={!message.trim()}>
            <ArrowUp aria-hidden />
          </InputGroupButton>
        </InputGroupAddon>
      </InputGroup>
    </form>
  );
}
