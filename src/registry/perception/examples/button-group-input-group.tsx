"use client";

import { CaseSensitive, Search } from "lucide-react";
import { useState } from "react";
import { Button } from "@/registry/perception/ui/button";
import { ButtonGroup } from "@/registry/perception/ui/button-group";
import { InputGroup, InputGroupAddon, InputGroupButton, InputGroupInput } from "@/registry/perception/ui/input-group";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/registry/perception/ui/tooltip";

export default function ButtonGroupInputGroup() {
  const [matchCase, setMatchCase] = useState(false);

  return (
    <form role="search" onSubmit={(event) => event.preventDefault()} className="w-full max-w-sm">
      <ButtonGroup aria-label="Search files" className="w-full">
        <InputGroup>
          <InputGroupAddon>
            <Search aria-hidden />
          </InputGroupAddon>
          <InputGroupInput type="search" aria-label="Search files" placeholder="Search files..." />
          <InputGroupAddon align="inline-end">
            <Tooltip>
              <TooltipTrigger
                render={
                  <InputGroupButton
                    size="icon-xs"
                    aria-label="Match case"
                    aria-pressed={matchCase}
                    onClick={() => setMatchCase((on) => !on)}
                    className="aria-pressed:bg-accent aria-pressed:text-accent-foreground"
                  />
                }
              >
                <CaseSensitive aria-hidden />
              </TooltipTrigger>
              <TooltipContent>{matchCase ? "Matching case" : "Match case"}</TooltipContent>
            </Tooltip>
          </InputGroupAddon>
        </InputGroup>
        <Button type="submit" variant="outline">
          Search
        </Button>
      </ButtonGroup>
    </form>
  );
}
