// @vitest-environment happy-dom
import { act } from "react";
import { createRoot, type Root } from "react-dom/client";
import { afterEach, expect, test } from "vitest";
import { FrameTheme } from "@/app/preview/[name]/frame-theme";
import { FramedPreview } from "./framed-preview";

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

const roots: Root[] = [];

afterEach(async () => {
  await act(async () => roots.splice(0).forEach((root) => root.unmount()));
  document.body.innerHTML = "";
  document.documentElement.removeAttribute("data-theme");
  document.documentElement.classList.remove("dark");
});

async function mount(node: React.ReactNode) {
  const host = document.body.appendChild(document.createElement("div"));
  const root = createRoot(host);
  roots.push(root);
  await act(async () => root.render(node));
  return host;
}

test("a framed preview is a lazy iframe at the example's route, sized from the list", async () => {
  const host = await mount(<FramedPreview name="navigation-menu-demo" />);
  const frame = host.querySelector("iframe")!;
  expect(frame.getAttribute("src")).toBe("/preview/navigation-menu-demo");
  expect(frame.getAttribute("loading")).toBe("lazy");
  expect(frame.getAttribute("title")).toBe("navigation-menu-demo example");
  expect(frame.style.height).toBe("420px");
  expect(frame.getAttribute("class")).toContain("w-full");
});

test("a theme change in another tab or the parent page reaches the frame", async () => {
  document.documentElement.dataset.theme = "dark";
  document.documentElement.classList.add("dark");
  await mount(<FrameTheme />);
  await act(async () => {
    window.dispatchEvent(new StorageEvent("storage", { key: "theme", newValue: "light" }));
  });
  expect(document.documentElement.dataset.theme).toBe("light");
  expect(document.documentElement.classList.contains("dark")).toBe(false);
  await act(async () => {
    window.dispatchEvent(new StorageEvent("storage", { key: "install", newValue: "manual" }));
  });
  expect(document.documentElement.dataset.theme).toBe("light");
});
