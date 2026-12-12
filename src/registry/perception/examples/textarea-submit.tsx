"use client";

import { useState, useSyncExternalStore, type FormEvent } from "react";
import { Button } from "@/registry/perception/ui/button";
import { Label } from "@/registry/perception/ui/label";
import { Textarea } from "@/registry/perception/ui/textarea";

const noop = () => () => {};

/** Cmd on Apple platforms, Ctrl elsewhere. The server renders Cmd. */
function platformModKey() {
  const platform = (navigator as Navigator & { userAgentData?: { platform: string } }).userAgentData?.platform;
  return /mac|iphone|ipad/i.test(platform ?? navigator.userAgent) ? "Cmd" : "Ctrl";
}

export default function TextareaSubmit() {
  const modKey = useSyncExternalStore(noop, platformModKey, () => "Cmd");
  const [comments, setComments] = useState<string[]>([]);

  function post(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const text = String(new FormData(form).get("comment") ?? "").trim();
    if (!text) return;
    setComments((current) => [...current, text]);
    form.reset();
  }

  return (
    <form onSubmit={post} className="flex w-full max-w-sm flex-col gap-2">
      <Label htmlFor="textarea-submit-comment">Comment</Label>
      <Textarea id="textarea-submit-comment" name="comment" placeholder="Leave a note for the team" />
      <div className="flex items-center justify-between gap-3">
        <p className="text-[13px] text-muted-foreground">
          {comments.length ? `${comments.length} posted` : `Press ${modKey}+Enter to post`}
        </p>
        <Button type="submit" size="sm">
          Post
        </Button>
      </div>
    </form>
  );
}
