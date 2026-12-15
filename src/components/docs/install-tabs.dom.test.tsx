// @vitest-environment happy-dom
import { readFileSync } from "node:fs";
import { act } from "react";
import { createRoot } from "react-dom/client";
import { renderToStaticMarkup } from "react-dom/server";
import { afterEach, beforeEach, expect, test } from "vitest";
import { getMDXComponents } from "@/components/mdx";
import { INSTALL_STORAGE_KEY, installScript } from "./install-tabs";

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

const { Tabs, Tab } = getMDXComponents();

function InstallBlock({ name }: { name: string }) {
  return (
    <Tabs items={["CLI", "Manual"]}>
      <Tab value="CLI">{`${name} cli`}</Tab>
      <Tab value="Manual">{`${name} manual`}</Tab>
    </Tabs>
  );
}

const panel = (text: string) =>
  [...document.querySelectorAll<HTMLElement>("[role=tabpanel]")].find((el) => el.textContent === text)!;
const shown = (text: string) => !panel(text).hasAttribute("hidden");

beforeEach(() => {
  localStorage.clear();
  sessionStorage.clear();
  delete document.documentElement.dataset.installPrepaint;
});
afterEach(() => {
  document.body.innerHTML = "";
});

async function renderPage() {
  const host = document.body.appendChild(document.createElement("div"));
  await act(async () =>
    createRoot(host).render(
      <>
        <InstallBlock name="dialog" />
        <InstallBlock name="button" />
      </>,
    ),
  );
}

test("picking Manual switches every install block on the page and remembers it", async () => {
  await renderPage();
  expect(shown("dialog cli")).toBe(true);
  const manual = [...document.querySelectorAll<HTMLElement>("[role=tab]")].find((tab) => tab.textContent === "Manual")!;
  await act(async () => manual.click());
  expect(shown("dialog manual")).toBe(true);
  expect(shown("button manual")).toBe(true);
  expect(localStorage.getItem(INSTALL_STORAGE_KEY)).toBe("manual");
});

test("a remembered choice is open when the next page loads", async () => {
  localStorage.setItem(INSTALL_STORAGE_KEY, "manual");
  await renderPage();
  expect(shown("button manual")).toBe(true);
  expect(shown("button cli")).toBe(false);
});

test("the pre-paint hint is dropped once the tabs are live", async () => {
  document.documentElement.dataset.installPrepaint = "manual";
  await renderPage();
  expect(document.documentElement.dataset.installPrepaint).toBeUndefined();
});

test("the server renders both panels, so the remembered one can show before the page's JavaScript runs", () => {
  const html = renderToStaticMarkup(<InstallBlock name="dialog" />);
  expect(html).toContain("data-install-tabs");
  expect(html).toMatch(/data-tab="cli"[^>]*>dialog cli</);
  expect(html).toMatch(/data-tab="manual"[^>]*>dialog manual</);
});

test("other tabs are left alone", () => {
  const html = renderToStaticMarkup(
    <Tabs items={["Account", "Password"]}>
      <Tab value="Account">a</Tab>
      <Tab value="Password">p</Tab>
    </Tabs>,
  );
  expect(html).not.toContain("data-install-tabs");
});

test("the pre-paint script marks the page only for a remembered Manual, and survives blocked storage", () => {
  const run = () => new Function(installScript)();
  localStorage.setItem(INSTALL_STORAGE_KEY, "manual");
  run();
  expect(document.documentElement.dataset.installPrepaint).toBe("manual");

  delete document.documentElement.dataset.installPrepaint;
  localStorage.setItem(INSTALL_STORAGE_KEY, "cli");
  run();
  expect(document.documentElement.dataset.installPrepaint).toBeUndefined();

  // A choice made in this tab (Fumadocs writes session storage first) wins over an older one.
  sessionStorage.setItem(INSTALL_STORAGE_KEY, "manual");
  run();
  expect(document.documentElement.dataset.installPrepaint).toBe("manual");

  const original = Object.getOwnPropertyDescriptor(window, "sessionStorage");
  Object.defineProperty(window, "sessionStorage", { configurable: true, get: () => { throw new Error("blocked"); } });
  expect(run).not.toThrow();
  if (original) Object.defineProperty(window, "sessionStorage", original);
});

test("the root layout runs the script in <head> and the stylesheet shows the remembered tab", () => {
  expect(readFileSync("src/app/layout.tsx", "utf8")).toMatch(/__html: installScript/);
  const css = readFileSync("src/app/globals.css", "utf8");
  expect(css).toContain('html[data-install-prepaint="manual"] [data-install-tabs]');
});
