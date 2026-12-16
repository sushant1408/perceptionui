// @vitest-environment happy-dom
import { act } from "react";
import { createRoot } from "react-dom/client";
import { afterEach, expect, test, vi } from "vitest";
import { CodeBlock, CodeBlockTabs } from "./code-block";

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

afterEach(() => {
  document.body.innerHTML = "";
  vi.useRealTimers();
  vi.unstubAllGlobals();
});

async function render(node: React.ReactNode) {
  const host = document.body.appendChild(document.createElement("div"));
  await act(async () => createRoot(host).render(node));
  return host;
}

async function until(check: () => boolean, ms = 5000) {
  const start = Date.now();
  while (!check()) {
    if (Date.now() - start > ms) throw new Error("timed out");
    await act(async () => new Promise((resolve) => setTimeout(resolve, 20)));
  }
}

function stubClipboard(writeText: (text: string) => Promise<void>) {
  vi.stubGlobal("navigator", { ...navigator, clipboard: { writeText } });
}

test("Shiki colors the tokens once it loads", async () => {
  const host = await render(<CodeBlock code="const answer = 42;" lang="ts" />);
  await until(() => !!host.querySelector('[style*="--shiki-dark"]'));
  const token = host.querySelector<HTMLElement>('[style*="--shiki-dark"]')!;
  expect(token.className).toContain("text-(--shiki-light)");
  expect(token.className).toContain("dark:text-(--shiki-dark)");
  expect(host.querySelector("[data-slot=code-block-pre]")!.textContent).toBe("const answer = 42;");
});

test("an unknown language stays plain without an error", async () => {
  const errors = vi.spyOn(console, "error").mockImplementation(() => {});
  const host = await render(<CodeBlock code="plain words" lang="not-a-language" />);
  await act(async () => new Promise((resolve) => setTimeout(resolve, 200)));
  expect(host.querySelector('[style*="--shiki"]')).toBeNull();
  expect(host.textContent).toContain("plain words");
  expect(errors).not.toHaveBeenCalled();
  errors.mockRestore();
});

test("copy writes the code and says Copied for 1.5 seconds", async () => {
  const written: string[] = [];
  stubClipboard(async (text) => {
    written.push(text);
  });
  const code = "npm install perceptionui\n";
  const host = await render(<CodeBlock code={code} lang="bash" />);
  vi.useFakeTimers();
  const button = host.querySelector<HTMLButtonElement>('[aria-label="Copy code"]')!;
  await act(async () => button.click());
  expect(written).toEqual([code]);
  expect(host.querySelector("[aria-live=polite]")!.textContent).toBe("Copied");
  expect(button.querySelector(".lucide-check")).not.toBeNull();
  await act(async () => vi.advanceTimersByTime(1500));
  expect(host.querySelector("[aria-live=polite]")!.textContent).toBe("");
  expect(button.querySelector(".lucide-copy")).not.toBeNull();
});

test("a refused clipboard shows nothing copied", async () => {
  stubClipboard(() => Promise.reject(new Error("denied")));
  const host = await render(<CodeBlock code="secret" lang="bash" />);
  const button = host.querySelector<HTMLButtonElement>('[aria-label="Copy code"]')!;
  await act(async () => button.click());
  expect(host.querySelector("[aria-live=polite]")!.textContent).toBe("");
  // Both icons stay mounted for the cross-fade; the button is only marked copied on success.
  expect(button.hasAttribute("data-copied")).toBe(false);
});

test("tabs switch files", async () => {
  const host = await render(
    <CodeBlockTabs
      items={[
        { label: "page.tsx", code: "export default function Page() {}", lang: "tsx" },
        { label: "globals.css", code: "body { margin: 0; }", lang: "css" },
      ]}
    />,
  );
  const tabs = [...host.querySelectorAll<HTMLElement>("[role=tab]")];
  expect(tabs.map((tab) => tab.textContent)).toEqual(["page.tsx", "globals.css"]);
  const visible = () => [...host.querySelectorAll<HTMLElement>("[role=tabpanel]")].find((panel) => !panel.hidden)!.textContent;
  expect(visible()).toContain("export default function Page()");
  await act(async () => tabs[1].click());
  expect(visible()).toContain("body { margin: 0; }");
});

test("a page without the clipboard (plain http) copies nothing and throws nothing", async () => {
  vi.stubGlobal("navigator", { ...navigator, clipboard: undefined });
  const errors: unknown[] = [];
  const onError = (event: ErrorEvent) => errors.push(event.error);
  window.addEventListener("error", onError);
  const host = await render(<CodeBlock code="secret" lang="bash" />);
  const button = host.querySelector<HTMLButtonElement>('[aria-label="Copy code"]')!;
  let thrown: unknown;
  try {
    await act(async () => button.click());
  } catch (error) {
    thrown = error;
  }
  window.removeEventListener("error", onError);
  expect(thrown).toBeUndefined();
  expect(errors).toEqual([]);
  expect(host.querySelector("[aria-live=polite]")!.textContent).toBe("");
});
