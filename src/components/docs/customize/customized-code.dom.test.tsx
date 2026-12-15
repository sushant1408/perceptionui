// @vitest-environment happy-dom
import { readFileSync } from "node:fs";
import { act } from "react";
import { createRoot } from "react-dom/client";
import { afterEach, expect, test } from "vitest";
import { CustomizeStage } from "./customize-panel";
import { CustomizedCode, CustomizeRoot } from "./customized-code";
import { inputControls } from "./input.controls";

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

afterEach(() => {
  document.body.innerHTML = "";
});

const source = readFileSync("src/registry/perception/examples/input-demo.tsx", "utf8");

async function render(node: React.ReactNode) {
  const host = document.body.appendChild(document.createElement("div"));
  await act(async () => createRoot(host).render(node));
  return host;
}

const tree = (
  <CustomizeRoot def={inputControls}>
    <CustomizeStage def={inputControls} />
    <CustomizedCode source={source}>
      <pre data-testid="built">built at build time</pre>
    </CustomizedCode>
  </CustomizeRoot>
);

const code = (host: HTMLElement) => host.querySelector("pre")?.textContent ?? "";

test("at defaults the Code tab keeps the code highlighted at build time", async () => {
  const host = await render(tree);
  expect(host.querySelector("[data-testid=built]")).not.toBeNull();
});

test("a choice in the panel is written into the Code tab, and Reset brings the original back", async () => {
  const host = await render(tree);
  const disabled = [...host.querySelectorAll<HTMLElement>("label")].find((label) => label.textContent === "Disabled")!;
  await act(async () => disabled.click());

  expect(host.querySelector("[data-testid=built]")).toBeNull();
  expect(code(host)).toContain("<Input");
  expect(code(host)).toMatch(/<Input\s+disabled\s+id="input-demo-name"/);

  await act(async () => host.querySelector<HTMLElement>("[aria-label=Reset]")!.click());
  expect(host.querySelector("[data-testid=built]")).not.toBeNull();
});

test("outside a shared root, the stage keeps its own choices and the code stays as built", async () => {
  const host = await render(
    <>
      <CustomizeStage def={inputControls} />
      <CustomizedCode source={source}>
        <pre data-testid="built">built at build time</pre>
      </CustomizedCode>
    </>,
  );
  const disabled = [...host.querySelectorAll<HTMLElement>("label")].find((label) => label.textContent === "Disabled")!;
  await act(async () => disabled.click());
  expect(host.querySelector("[role=switch]")?.getAttribute("aria-checked")).toBe("true");
  expect(host.querySelector("[data-testid=built]")).not.toBeNull();
});
