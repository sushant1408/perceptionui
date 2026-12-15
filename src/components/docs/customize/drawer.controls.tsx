"use client";

import { Minus, Plus } from "lucide-react";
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
import { unless } from "./code";
import type { ControlsDef } from "./types";

type PlaygroundProps = { variant: "default" | "floating"; showSwipeHandle: boolean };

/** The Drawer demo with the panel's values. At defaults it renders exactly `drawer-demo.tsx`. */
function DrawerPlayground({ variant, showSwipeHandle }: PlaygroundProps) {
  const [goal, setGoal] = useState(350);
  const [saved, setSaved] = useState(false);

  return (
    <Drawer onOpenChange={(open) => open && setSaved(false)}>
      <DrawerTrigger render={<Button variant="outline" />}>Move goal</DrawerTrigger>
      <DrawerContent
        variant={variant === "default" ? undefined : variant}
        showSwipeHandle={showSwipeHandle ? undefined : false}
      >
        <DrawerHeader>
          <DrawerTitle>Move goal</DrawerTitle>
          <DrawerDescription>Set how many calories you want to burn every day.</DrawerDescription>
        </DrawerHeader>
        <div className="flex items-center justify-center gap-6 px-4 py-2">
          <Button
            variant="outline"
            size="icon-lg"
            className="rounded-full"
            aria-label="Decrease by 10"
            disabled={goal <= 200}
            onClick={() => setGoal(goal - 10)}
          >
            <Minus aria-hidden />
          </Button>
          <div className="flex w-32 flex-col items-center">
            <span className="text-6xl font-semibold tracking-tighter tabular-nums" aria-live="polite">
              {goal}
            </span>
            <span className="text-xs tracking-wide text-muted-foreground uppercase">Calories a day</span>
          </div>
          <Button
            variant="outline"
            size="icon-lg"
            className="rounded-full"
            aria-label="Increase by 10"
            disabled={goal >= 600}
            onClick={() => setGoal(goal + 10)}
          >
            <Plus aria-hidden />
          </Button>
        </div>
        <DrawerFooter>
          {saved ? (
            <>
              <p role="status" className="py-1.5 text-center text-sm">
                Goal set to {goal} calories a day.
              </p>
              <DrawerClose render={<Button />}>Done</DrawerClose>
            </>
          ) : (
            <>
              <Button onClick={() => setSaved(true)}>Save goal</Button>
              <DrawerClose render={<Button variant="outline" />}>Cancel</DrawerClose>
            </>
          )}
        </DrawerFooter>
      </DrawerContent>
    </Drawer>
  );
}

export const drawerControls: ControlsDef = {
  controls: [
    { kind: "select", prop: "variant", label: "Variant", options: ["default", "floating"], default: "default", code: [{ tag: "DrawerContent", value: unless("default") }] },
    { kind: "toggle", prop: "showSwipeHandle", label: "Swipe handle", default: true, code: [{ tag: "DrawerContent" }] },
  ],
  render: (values) => (
    <DrawerPlayground
      variant={values.variant as PlaygroundProps["variant"]}
      showSwipeHandle={Boolean(values.showSwipeHandle)}
    />
  ),
};
