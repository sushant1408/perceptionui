"use client";

import { AudioLines, Plus } from "lucide-react";
import { useState } from "react";
import { Button } from "@/registry/perception/ui/button";
import { ButtonGroup } from "@/registry/perception/ui/button-group";
import { InputGroup, InputGroupAddon, InputGroupButton, InputGroupInput } from "@/registry/perception/ui/input-group";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/registry/perception/ui/tooltip";

export default function ButtonGroupNested() {
  const [voice, setVoice] = useState(false);

  // Groups inside a group keep their own joins and sit 8px apart.
  return (
    <ButtonGroup aria-label="Message" className="w-full max-w-sm">
      <ButtonGroup aria-label="Attachments">
        <Button variant="outline" size="icon" aria-label="Add an attachment">
          <Plus aria-hidden />
        </Button>
      </ButtonGroup>
      <ButtonGroup aria-label="Compose" className="flex-1">
        <InputGroup>
          <InputGroupInput
            aria-label="Message"
            placeholder={voice ? "Record and send audio..." : "Send a message..."}
            readOnly={voice}
          />
          <InputGroupAddon align="inline-end">
            <Tooltip>
              <TooltipTrigger
                render={
                  <InputGroupButton
                    size="icon-xs"
                    aria-label="Voice mode"
                    aria-pressed={voice}
                    onClick={() => setVoice((on) => !on)}
                    className="aria-pressed:bg-primary aria-pressed:text-primary-foreground"
                  />
                }
              >
                <AudioLines aria-hidden />
              </TooltipTrigger>
              <TooltipContent>{voice ? "Turn off voice mode" : "Voice mode"}</TooltipContent>
            </Tooltip>
          </InputGroupAddon>
        </InputGroup>
      </ButtonGroup>
    </ButtonGroup>
  );
}
