"use client";

import { Button } from "@/registry/perception/ui/button";
import { Input } from "@/registry/perception/ui/input";

export default function InputInline() {
  return (
    <form role="search" onSubmit={(event) => event.preventDefault()} className="flex w-full max-w-sm items-center gap-2">
      <Input type="search" name="q" aria-label="Search components" placeholder="Search components..." />
      <Button type="submit" variant="outline">
        Search
      </Button>
    </form>
  );
}
