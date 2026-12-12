// @vitest-environment happy-dom
import { act } from "react";
import { createRoot } from "react-dom/client";
import { afterEach, expect, test } from "vitest";
import { Field, FieldItem, FieldLabel, FieldLegend, FieldSet } from "./field";
import { RadioGroup, RadioGroupItem } from "./radio-group";

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

afterEach(() => {
  document.body.innerHTML = "";
});

const options = ["default", "comfortable", "compact"];

async function render() {
  const host = document.body.appendChild(document.createElement("div"));
  await act(async () =>
    createRoot(host).render(
      <Field name="density">
        <FieldSet render={<RadioGroup defaultValue="comfortable" />}>
          <FieldLegend>Density</FieldLegend>
          {options.map((option) => (
            <FieldItem key={option}>
              <FieldLabel>
                <RadioGroupItem value={option} />
                {option}
              </FieldLabel>
            </FieldItem>
          ))}
        </FieldSet>
      </Field>,
    ),
  );
  return host;
}

const checked = (host: HTMLElement) =>
  [...host.querySelectorAll("[data-slot=radio-group-item]")].map((radio) => radio.getAttribute("aria-checked"));

test("clicking a label selects its radio", async () => {
  const host = await render();
  expect(checked(host)).toEqual(["false", "true", "false"]);
  await act(async () => host.querySelectorAll("label")[2].click());
  expect(checked(host)).toEqual(["false", "false", "true"]);
});

test("arrow keys move the selection", async () => {
  const host = await render();
  const radios = host.querySelectorAll<HTMLElement>("[data-slot=radio-group-item]");
  radios[1].focus();
  await act(async () => {
    radios[1].dispatchEvent(new KeyboardEvent("keydown", { key: "ArrowDown", bubbles: true }));
  });
  expect(checked(host)).toEqual(["false", "false", "true"]);
  expect(document.activeElement).toBe(radios[2]);
});

test("a FieldSet legend names the group", async () => {
  const host = await render();
  const group = host.querySelector("[role=radiogroup]")!;
  const legend = document.getElementById(group.getAttribute("aria-labelledby") ?? "");
  expect(legend?.textContent).toBe("Density");
});
