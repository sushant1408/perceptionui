import type { ComponentType } from "react";
import DialogControlled from "@/registry/perception/examples/dialog-controlled";
import DialogDemo from "@/registry/perception/examples/dialog-demo";
import DialogDestructive from "@/registry/perception/examples/dialog-destructive";
import DialogNested from "@/registry/perception/examples/dialog-nested";
import DialogScroll from "@/registry/perception/examples/dialog-scroll";

/** Every `registry:example` item, by name, so docs pages can render one by naming it. */
export const registryIndex: Record<string, ComponentType> = {
  "dialog-controlled": DialogControlled,
  "dialog-demo": DialogDemo,
  "dialog-destructive": DialogDestructive,
  "dialog-nested": DialogNested,
  "dialog-scroll": DialogScroll,
};
