import { renderToStaticMarkup } from "react-dom/server";
import { expect, test } from "vitest";
import { baseOptions } from "@/lib/layout.shared";

test("docs layout hides Fumadocs' theme switch", () => {
  expect(baseOptions().themeSwitch?.enabled).toBe(false);
});

test("docs nav shows the PerceptionUI logo and links home", () => {
  const title = baseOptions().nav?.title;
  const html = renderToStaticMarkup(<>{typeof title === "function" ? null : title}</>);
  expect(html).toContain("perceptionui");
  expect(html).toContain("<svg");
  expect(baseOptions().nav?.url ?? "/").toBe("/");
});

test("docs nav carries the site's theme toggle", () => {
  const custom = baseOptions().links?.find((item) => item.type === "custom");
  expect(custom?.secondary).toBe(true);
  const html = renderToStaticMarkup(<>{custom && "children" in custom ? custom.children : null}</>);
  expect(html).toContain("Switch to light theme");
});
