"use client";

import { Button } from "@/registry/perception/ui/button";
import { ButtonGroup } from "@/registry/perception/ui/button-group";
import { Input } from "@/registry/perception/ui/input";

export default function InputButtonGroup() {
  return (
    <form role="search" onSubmit={(event) => event.preventDefault()} className="w-full max-w-sm">
      <ButtonGroup aria-label="Search" className="w-full">
        <Input type="search" name="q" aria-label="Search" placeholder="Type to search..." />
        <Button type="submit" variant="outline">
          Search
        </Button>
      </ButtonGroup>
    </form>
  );
}
