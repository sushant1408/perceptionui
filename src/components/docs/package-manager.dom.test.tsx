// @vitest-environment happy-dom
import { act } from "react";
import { createRoot } from "react-dom/client";
import { afterEach, expect, test, vi } from "vitest";
import { InstallCommand } from "./install-command";
import { primaryInstallCommand } from "./copy-markdown";
import { InstallCopyButton } from "./package-manager";

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

afterEach(() => {
  document.body.innerHTML = "";
  localStorage.clear();
  vi.unstubAllGlobals();
});

const command = "npx shadcn@latest add https://perceptionui.dev/r/dialog.json";

async function mount() {
  const host = document.body.appendChild(document.createElement("div"));
  await act(async () =>
    createRoot(host).render(
      <>
        <InstallCopyButton command={command} />
        <InstallCommand command={command} />
      </>,
    ),
  );
  return host;
}

test("the page's install command is the first InstallCommand in its source", () => {
  expect(primaryInstallCommand(`intro\n<InstallCommand command="${command}" />\n<InstallCommand command="npm install perceptionui" />`)).toBe(command);
  expect(primaryInstallCommand("# Installation\n\nNo command here.")).toBeNull();
});

test("Copy puts the install command on the clipboard, written for the chosen manager", async () => {
  const writeText = vi.fn(() => Promise.resolve());
  vi.stubGlobal("navigator", { clipboard: { writeText } });
  localStorage.setItem("pm", "bun");
  const host = await mount();
  const copy = host.querySelector<HTMLButtonElement>('button[aria-label^="Copy install command"]')!;
  expect(copy.getAttribute("aria-label")).toBe("Copy install command for bun");
  await act(async () => copy.click());
  expect(writeText).toHaveBeenCalledWith("bunx --bun shadcn@latest add https://perceptionui.dev/r/dialog.json");
});

test("picking a manager from the header menu rewrites every block and is remembered", async () => {
  const host = await mount();
  const trigger = host.querySelector<HTMLButtonElement>('button[aria-label="Package manager"]')!;
  await act(async () => trigger.click());
  const pnpm = [...document.querySelectorAll<HTMLElement>("[role=menuitemradio]")].find((item) => item.textContent?.includes("pnpm"))!;
  await act(async () => pnpm.click());
  expect(host.querySelector("pre")!.textContent).toBe("pnpm dlx shadcn@latest add https://perceptionui.dev/r/dialog.json");
  expect(localStorage.getItem("pm")).toBe("pnpm");
});
