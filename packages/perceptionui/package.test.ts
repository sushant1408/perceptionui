import { execSync } from "node:child_process";
import { existsSync, readFileSync } from "node:fs";
import { expect, test } from "vitest";

const dir = "packages/perceptionui";
const read = (path: string) => readFileSync(path, "utf8");
const json = (path: string) => JSON.parse(read(path));

test("the package publishes one stylesheet under the MIT license", () => {
  const pkg = json(`${dir}/package.json`);
  expect(pkg.name).toBe("perceptionui");
  expect(pkg.version).toBe("0.3.0");
  expect(pkg.license).toBe("MIT");
  expect(pkg.exports).toEqual({ "./tailwind.css": "./tailwind.css" });
  expect(pkg.files).toEqual(["tailwind.css", "README.md", "LICENSE"]);
  expect(pkg.peerDependencies?.tailwindcss).toBe(">=4.1");
  expect(pkg.main).toBeUndefined();
  expect(pkg.module).toBeUndefined();
});

test("LICENSE is the MIT text", () => {
  expect(existsSync(`${dir}/LICENSE`)).toBe(true);
  const license = read(`${dir}/LICENSE`);
  expect(license.startsWith("MIT License")).toBe(true);
  expect(license).toContain("Copyright (c) 2026");
});

test("the site imports the package right after tailwindcss", () => {
  const lines = read("src/app/globals.css").split("\n").map((line) => line.trim());
  const at = lines.indexOf('@import "tailwindcss";');
  expect(at).toBeGreaterThanOrEqual(0);
  expect(lines[at + 1]).toBe('@import "perceptionui/tailwind.css";');
});

test("the site depends on the workspace copy", () => {
  const site = json("package.json");
  expect(site.name).toBe("perceptionui-site");
  expect(site.dependencies?.perceptionui).toBe("workspace:*");
});

test("no node_modules is committed inside the package", () => {
  const tracked = execSync("git ls-files packages", { encoding: "utf8" }).split("\n");
  expect(tracked.filter((path) => path.split("/").includes("node_modules"))).toEqual([]);
});
