"use client";

import { Check, Copy } from "lucide-react";
import { useState } from "react";
import { Button } from "@/registry/perception/ui/button";
import {
  Drawer,
  DrawerClose,
  DrawerContent,
  DrawerDescription,
  DrawerFooter,
  DrawerHeader,
  DrawerTitle,
  DrawerTrigger,
} from "@/registry/perception/ui/drawer";
import { Input } from "@/registry/perception/ui/input";

const link = "https://perceptionui.dev/p/perception-design-system-tokens";

export default function DrawerFloating() {
  const [copied, setCopied] = useState(false);

  function copy() {
    void navigator.clipboard.writeText(link).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    });
  }

  return (
    <Drawer>
      <DrawerTrigger render={<Button variant="outline" />}>Share link</DrawerTrigger>
      <DrawerContent variant="floating">
        <DrawerHeader>
          <DrawerTitle>Share &quot;Perception Design System: Tokens, Components and Docs&quot;</DrawerTitle>
          <DrawerDescription>Anyone at Perception Labs with the link can view it.</DrawerDescription>
        </DrawerHeader>
        <div className="flex gap-2 px-4">
          <Input readOnly aria-label="Project link" value={link} className="min-w-0 flex-1" />
          <Button variant="outline" onClick={copy}>
            {copied ? <Check aria-hidden data-icon="inline-start" /> : <Copy aria-hidden data-icon="inline-start" />}
            {copied ? "Copied" : "Copy"}
          </Button>
        </div>
        <DrawerFooter>
          <DrawerClose render={<Button />}>Done</DrawerClose>
        </DrawerFooter>
      </DrawerContent>
    </Drawer>
  );
}
