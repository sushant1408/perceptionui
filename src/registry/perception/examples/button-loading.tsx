"use client";

import { LoaderCircle } from "lucide-react";
import { useState, type FormEvent } from "react";
import { Button } from "@/registry/perception/ui/button";

export default function ButtonLoading() {
  const [saving, setSaving] = useState(false);

  async function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (saving) return;
    setSaving(true);
    try {
      await new Promise((resolve) => setTimeout(resolve, 1500));
    } finally {
      setSaving(false);
    }
  }

  return (
    <form onSubmit={save}>
      {/* A fixed minimum width, so the label change doesn't resize the button. */}
      <Button type="submit" disabled={saving} focusableWhenDisabled className="min-w-32">
        {saving && <LoaderCircle aria-hidden className="animate-spin motion-reduce:animate-none" />}
        {saving ? "Saving..." : "Save changes"}
      </Button>
    </form>
  );
}
