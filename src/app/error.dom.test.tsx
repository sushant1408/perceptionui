// @vitest-environment happy-dom
import { act } from "react";
import { createRoot } from "react-dom/client";
import { expect, test, vi } from "vitest";
import ErrorPage from "@/app/error";

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

test("the error page retries, links home, and shows the error's reference", async () => {
  const retry = vi.fn();
  const host = document.createElement("div");
  document.body.append(host);
  const root = createRoot(host);
  const error = Object.assign(new Error("boom"), { digest: "abc123" });
  await act(async () => root.render(<ErrorPage error={error} retry={retry} reset={() => {}} />));
  expect(host.querySelector("h1")?.textContent).toMatch(/went wrong/i);
  expect(host.textContent).toContain("abc123");
  expect(host.querySelector('a[href="/"]')).toBeTruthy();
  const button = [...host.querySelectorAll("button")].find((b) => /try again/i.test(b.textContent ?? ""))!;
  await act(async () => button.click());
  expect(retry).toHaveBeenCalledTimes(1);
  await act(async () => root.unmount());
});

test("a thrown value that isn't an Error still shows the page", async () => {
  const host = document.createElement("div");
  const root = createRoot(host);
  await act(async () => root.render(<ErrorPage error="nope" retry={() => {}} reset={() => {}} />));
  expect(host.querySelector("h1")).toBeTruthy();
  await act(async () => root.unmount());
});
