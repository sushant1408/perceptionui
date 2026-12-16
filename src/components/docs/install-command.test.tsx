// @vitest-environment happy-dom
import { act } from "react";
import { createRoot } from "react-dom/client";
import { renderToStaticMarkup } from "react-dom/server";
import { afterEach, expect, test } from "vitest";
import { InstallCommand } from "./install-command";
import { setPackageManager, toManager } from "./package-manager";

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

afterEach(() => {
  document.body.innerHTML = "";
  localStorage.clear();
});

test.each([
  ["npm", "npx shadcn@latest add https://perceptionui.dev/r/button.json", "npm install @base-ui/react@1.9.0"],
  ["pnpm", "pnpm dlx shadcn@latest add https://perceptionui.dev/r/button.json", "pnpm add @base-ui/react@1.9.0"],
  ["yarn", "yarn dlx shadcn@latest add https://perceptionui.dev/r/button.json", "yarn add @base-ui/react@1.9.0"],
  ["bun", "bunx --bun shadcn@latest add https://perceptionui.dev/r/button.json", "bun add @base-ui/react@1.9.0"],
] as const)("converts npx and npm install for %s", (manager, cli, install) => {
  expect(toManager("npx shadcn@latest add https://perceptionui.dev/r/button.json", manager)).toBe(cli);
  expect(toManager("npm install @base-ui/react@1.9.0", manager)).toBe(install);
});

test("the server renders npm, and the block names the manager without a picker of its own", () => {
  const html = renderToStaticMarkup(<InstallCommand command="npm install perceptionui" />);
  expect(html).toContain("npm install perceptionui");
  // The choice moved to the page header; each block only shows which manager it's written for.
  expect(html).not.toContain('aria-label="Package manager"');
  expect(html).toMatch(/data-manager="npm"/);
});

test("choosing pnpm changes every block on the page and is remembered", async () => {
  const host = document.body.appendChild(document.createElement("div"));
  await act(async () =>
    createRoot(host).render(
      <>
        <InstallCommand command="npx shadcn@latest add https://perceptionui.dev/r/button.json" />
        <InstallCommand command="npm install @base-ui/react@1.9.0" />
      </>,
    ),
  );
  await act(async () => setPackageManager("pnpm"));
  const code = [...host.querySelectorAll("pre")].map((pre) => pre.textContent);
  expect(code).toEqual(["pnpm dlx shadcn@latest add https://perceptionui.dev/r/button.json", "pnpm add @base-ui/react@1.9.0"]);
  expect(localStorage.getItem("pm")).toBe("pnpm");
});

// Fumadocs pads code through `.shiki .line`, so bare text in the <pre> sits against the edge.
test("the command sits in a padded code line, like every other code block", () => {
  const html = renderToStaticMarkup(<InstallCommand command="npm install perceptionui" />);
  expect(html).toMatch(/<pre[^>]*><code[^>]*><span class="line">npm install perceptionui<\/span><\/code><\/pre>/);
});
