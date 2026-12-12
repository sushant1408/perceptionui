import type { ComponentType } from "react";
import ButtonDemo from "@/registry/perception/examples/button-demo";
import ButtonLink from "@/registry/perception/examples/button-link";
import ButtonLoading from "@/registry/perception/examples/button-loading";
import ButtonSizes from "@/registry/perception/examples/button-sizes";
import ButtonVariants from "@/registry/perception/examples/button-variants";
import ButtonWithIcon from "@/registry/perception/examples/button-with-icon";
import DialogControlled from "@/registry/perception/examples/dialog-controlled";
import DialogDemo from "@/registry/perception/examples/dialog-demo";
import DialogDestructive from "@/registry/perception/examples/dialog-destructive";
import DialogNested from "@/registry/perception/examples/dialog-nested";
import DialogScroll from "@/registry/perception/examples/dialog-scroll";

/** Every `registry:example` item, by name, so docs pages can render one by naming it. */
export const registryIndex: Record<string, ComponentType> = {
  "button-demo": ButtonDemo,
  "button-link": ButtonLink,
  "button-loading": ButtonLoading,
  "button-sizes": ButtonSizes,
  "button-variants": ButtonVariants,
  "button-with-icon": ButtonWithIcon,
  "dialog-controlled": DialogControlled,
  "dialog-demo": DialogDemo,
  "dialog-destructive": DialogDestructive,
  "dialog-nested": DialogNested,
  "dialog-scroll": DialogScroll,
};
