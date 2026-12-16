"use client";

import { type FocusEvent, useState } from "react";
import { Button } from "@/registry/perception/ui/button";
import { Checkbox } from "@/registry/perception/ui/checkbox";
import { Field, FieldItem, FieldLabel } from "@/registry/perception/ui/field";
import { Input } from "@/registry/perception/ui/input";
import { Rating } from "@/registry/perception/ui/rating";
import { Switch } from "@/registry/perception/ui/switch";

type Heard = { role: string; name: string; state: string };

/** Roughly what a screen reader announces for the focused control. */
function describe(el: HTMLElement): Heard {
  const input = el as HTMLInputElement;
  const role =
    el.getAttribute("role") ??
    (el.tagName === "BUTTON" ? "button" : el.tagName === "A" ? "link" : input.type === "email" ? "text field" : input.type || "control");
  const byIds = (ids: string | null) =>
    ids
      ?.split(" ")
      .map((id) => document.getElementById(id)?.textContent?.trim())
      .filter(Boolean)
      .join(" ");
  const name =
    el.getAttribute("aria-label") ?? byIds(el.getAttribute("aria-labelledby")) ?? input.labels?.[0]?.textContent?.trim() ?? el.textContent?.trim() ?? "";
  const checked = el.getAttribute("aria-checked") ?? (input.type === "checkbox" ? String(input.checked) : null);
  const state =
    checked === "true" ? (role === "switch" ? "on" : "checked") : checked === "false" ? (role === "switch" ? "off" : "not checked") : input.value ? input.value : "";
  return { role: role === "radio" ? "radio button" : role, name: name || "unnamed", state };
}

/** A form to tab through, and beside it roughly what a screen reader announces for the focused control. */
export function KeyboardLab() {
  const [heard, setHeard] = useState<Heard | null>(null);
  const onFocus = (event: FocusEvent<HTMLFormElement>) => setHeard(describe(event.target as HTMLElement));
  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
      <form
        onFocus={onFocus}
        onSubmit={(event) => event.preventDefault()}
        className="flex flex-col gap-5 rounded-2xl bg-card p-5 inset-ring inset-ring-foreground/10"
      >
        <Field>
          <FieldLabel>Email</FieldLabel>
          <Input type="email" placeholder="name@company.com" autoComplete="off" />
        </Field>
        <Field>
          <FieldItem>
            <FieldLabel>
              <Switch />
              Weekly digest
            </FieldLabel>
          </FieldItem>
        </Field>
        <Field>
          <FieldItem>
            <FieldLabel>
              <Checkbox defaultChecked />I agree to the terms
            </FieldLabel>
          </FieldItem>
        </Field>
        <Rating defaultValue={3} aria-label="Rate the newsletter" />
        <Button type="submit">Subscribe</Button>
      </form>
      <div aria-hidden className="flex flex-col justify-between gap-6 rounded-2xl bg-background p-5 inset-ring inset-ring-foreground/10">
        <span className="font-mono text-xs text-muted-foreground">What a screen reader hears</span>
        {heard ? (
          <p className="text-2xl leading-snug font-medium tracking-[-0.02em] text-pretty">
            <span className="text-brand">{heard.role}</span>, {heard.name}
            {heard.state && <span className="text-muted-foreground">, {heard.state}</span>}
          </p>
        ) : (
          <p className="text-2xl leading-snug font-medium tracking-[-0.02em] text-muted-foreground">Press Tab to begin.</p>
        )}
        <span className="text-sm text-muted-foreground">Space toggles, arrows rate, Enter submits.</span>
      </div>
    </div>
  );
}
