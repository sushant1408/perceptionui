// @vitest-environment happy-dom
import { act } from "react";
import { createRoot } from "react-dom/client";
import { afterEach, expect, test } from "vitest";
import CheckboxInvalid from "@/registry/perception/examples/checkbox-invalid";
import ComboboxInvalid from "@/registry/perception/examples/combobox-invalid";
import InputInvalid from "@/registry/perception/examples/input-invalid";
import InputOTPInvalid from "@/registry/perception/examples/input-otp-invalid";
import NumberFieldInvalid from "@/registry/perception/examples/number-field-invalid";
import RadioGroupInvalid from "@/registry/perception/examples/radio-group-invalid";
import SelectInvalid from "@/registry/perception/examples/select-invalid";
import SwitchInvalid from "@/registry/perception/examples/switch-invalid";
import TextareaInvalid from "@/registry/perception/examples/textarea-invalid";

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

afterEach(() => {
  document.body.innerHTML = "";
});

// An "Invalid" example shows the invalid state as soon as it renders, with nothing to click first.
test.each([
  ["checkbox-invalid", CheckboxInvalid, "Accept the terms to create your account."],
  ["switch-invalid", SwitchInvalid, "Turn this on to continue."],
  ["radio-group-invalid", RadioGroupInvalid, "Pick a size to add it to your cart."],
  ["combobox-invalid", ComboboxInvalid, "Pick the framework this project deploys with."],
  ["input-invalid", InputInvalid, "Add the domain, like sam@perception.com."],
  ["select-invalid", SelectInvalid, "Choose a role for the new member."],
  ["input-otp-invalid", InputOTPInvalid, "That code didn't match."],
  ["number-field-invalid", NumberFieldInvalid, "The room holds 8 guests at most."],
  ["textarea-invalid", TextareaInvalid, "Write at least a sentence, so reviewers know what changed."],
])("%s is invalid when it first renders", async (_name, Example, message) => {
  const host = document.body.appendChild(document.createElement("div"));
  await act(async () => createRoot(host).render(<Example />));
  expect(host.textContent).toContain(message);
  expect(host.querySelector("[aria-invalid='true'], [data-invalid]")).not.toBeNull();
});
