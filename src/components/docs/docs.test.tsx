import { readFileSync } from "node:fs";
import { expect, test } from "vitest";
import { registryIndex } from "./registry-index";
import { readItemSource } from "./registry-source";

const registry = JSON.parse(readFileSync("registry.json", "utf8")) as {
  items: { name: string; type: string }[];
};

test("every example in the registry has a preview, and nothing else does", () => {
  const examples = registry.items.filter((item) => item.type === "registry:example").map((item) => item.name);
  expect(Object.keys(registryIndex).sort()).toEqual(examples.sort());
});

test("an item's source is its files' exact text", async () => {
  const [file] = await readItemSource("dialog-demo");
  expect(file.path).toBe("src/registry/perception/examples/dialog-demo.tsx");
  expect(file.code).toBe(readFileSync(file.path, "utf8"));

  const dialog = await readItemSource("dialog");
  expect(dialog.map((f) => f.path)).toEqual([
    "src/registry/perception/ui/dialog.tsx",
    "src/registry/perception/ui/dialog.css",
  ]);
});

test("an unknown item is an error, not an empty block", async () => {
  await expect(readItemSource("nope")).rejects.toThrow(/nope/);
});
