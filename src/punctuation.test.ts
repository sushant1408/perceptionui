import { readdirSync, readFileSync, statSync } from "node:fs";
import { join } from "node:path";
import { expect, test } from "vitest";

const ROOTS = ["src", "content", "docs", "packages", "registry.json"];
const TEXT = /\.(tsx?|css|mdx?|json)$/;

function files(path: string): string[] {
  if (!statSync(path).isDirectory()) return [path];
  return readdirSync(path)
    .filter((name) => name !== "node_modules")
    .flatMap((name) => files(join(path, name)))
    .filter((file) => TEXT.test(file));
}

test("no em dash, en dash or ellipsis character anywhere: hyphens and three dots only", () => {
  const banned = /[\u2014\u2013\u2026]/;
  const offenders = ROOTS.flatMap(files).filter((file) => banned.test(readFileSync(file, "utf8")));
  expect(offenders).toEqual([]);
});

test("no curly quotes or apostrophes: &apos; and &quot; in JSX and MDX text, plain ' and \" in code", () => {
  const banned = /[\u2018\u2019\u201C\u201D]/;
  const offenders = ROOTS.flatMap(files).filter((file) => banned.test(readFileSync(file, "utf8")));
  expect(offenders).toEqual([]);
});
