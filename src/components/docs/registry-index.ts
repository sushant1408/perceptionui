import type { ComponentType } from "react";
import ButtonDemo from "@/registry/perception/examples/button-demo";
import ButtonGroupDemo from "@/registry/perception/examples/button-group-demo";
import ButtonGroupInput from "@/registry/perception/examples/button-group-input";
import ButtonGroupPagination from "@/registry/perception/examples/button-group-pagination";
import ButtonGroupVertical from "@/registry/perception/examples/button-group-vertical";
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
import FieldDemo from "@/registry/perception/examples/field-demo";
import FieldDisabled from "@/registry/perception/examples/field-disabled";
import FieldFieldset from "@/registry/perception/examples/field-fieldset";
import FieldHorizontal from "@/registry/perception/examples/field-horizontal";
import FieldValidation from "@/registry/perception/examples/field-validation";
import InputDemo from "@/registry/perception/examples/input-demo";
import InputDisabled from "@/registry/perception/examples/input-disabled";
import InputFile from "@/registry/perception/examples/input-file";
import InputGroupDemo from "@/registry/perception/examples/input-group-demo";
import InputGroupIcon from "@/registry/perception/examples/input-group-icon";
import InputGroupPassword from "@/registry/perception/examples/input-group-password";
import InputGroupTextarea from "@/registry/perception/examples/input-group-textarea";
import InputInvalid from "@/registry/perception/examples/input-invalid";
import LabelDemo from "@/registry/perception/examples/label-demo";
import TextareaCounter from "@/registry/perception/examples/textarea-counter";
import TextareaDemo from "@/registry/perception/examples/textarea-demo";
import TextareaSubmit from "@/registry/perception/examples/textarea-submit";

/** Every `registry:example` item, by name, so docs pages can render one by naming it. */
export const registryIndex: Record<string, ComponentType> = {
  "button-demo": ButtonDemo,
  "button-group-demo": ButtonGroupDemo,
  "button-group-input": ButtonGroupInput,
  "button-group-pagination": ButtonGroupPagination,
  "button-group-vertical": ButtonGroupVertical,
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
  "field-demo": FieldDemo,
  "field-disabled": FieldDisabled,
  "field-fieldset": FieldFieldset,
  "field-horizontal": FieldHorizontal,
  "field-validation": FieldValidation,
  "input-demo": InputDemo,
  "input-disabled": InputDisabled,
  "input-file": InputFile,
  "input-group-demo": InputGroupDemo,
  "input-group-icon": InputGroupIcon,
  "input-group-password": InputGroupPassword,
  "input-group-textarea": InputGroupTextarea,
  "input-invalid": InputInvalid,
  "label-demo": LabelDemo,
  "textarea-counter": TextareaCounter,
  "textarea-demo": TextareaDemo,
  "textarea-submit": TextareaSubmit,
};
