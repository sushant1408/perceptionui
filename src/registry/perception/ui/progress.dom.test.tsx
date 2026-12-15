// @vitest-environment happy-dom
import { act } from "react";
import { createRoot } from "react-dom/client";
import { afterEach, expect, test } from "vitest";
import { Progress, ProgressLabel, ProgressValue } from "./progress";

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

afterEach(() => {
  document.body.innerHTML = "";
});

test("it is a progressbar with its value, named by its label", async () => {
  const host = document.body.appendChild(document.createElement("div"));
  await act(async () =>
    createRoot(host).render(
      <Progress value={66} locale="en-US">
        <ProgressLabel>Upload progress</ProgressLabel>
        <ProgressValue />
      </Progress>,
    ),
  );
  const bar = host.querySelector('[role="progressbar"]')!;
  expect(bar.getAttribute("aria-valuenow")).toBe("66");
  expect(bar.getAttribute("aria-valuetext")).toBe("66%");
  const label = host.querySelector('[data-slot="progress-label"]')!;
  expect(bar.getAttribute("aria-labelledby")).toBe(label.id);
  expect(host.querySelector('[data-slot="progress-value"]')?.textContent).toBe("66%");
});
