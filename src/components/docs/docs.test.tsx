import { readFileSync } from "node:fs";
import { describe, expect, test } from "vitest";
import { toCopyMarkdown } from "./copy-markdown";
import { exampleLoaders } from "./registry-index";
import { readItemSource } from "./registry-source";

const registry = JSON.parse(readFileSync("registry.json", "utf8")) as {
  items: { name: string; type: string }[];
};

test("every example in the registry has a preview, and nothing else does", () => {
  const examples = registry.items.filter((item) => item.type === "registry:example").map((item) => item.name);
  expect(Object.keys(exampleLoaders).sort()).toEqual(examples.sort());
});

test("an item's source is its files' exact text", async () => {
  const [file] = await readItemSource("dialog-demo");
  expect(file.path).toBe("src/registry/perception/examples/dialog-demo.tsx");
  expect(file.code).toBe(readFileSync(file.path, "utf8"));

  const dialog = await readItemSource("dialog");
  expect(dialog.map((f) => f.path)).toEqual([
    "src/registry/perception/ui/dialog.tsx",
  ]);
});

test("the Manual tab installs perceptionui and adds the import", async () => {
  const mdx = readFileSync("content/docs/components/dialog.mdx", "utf8");
  const manual = mdx.slice(mdx.indexOf('<Tab value="Manual">'), mdx.indexOf("</Tabs>"));
  expect(manual).toContain("npm install @base-ui/react@1.9.0 lucide-react perceptionui");
  expect(manual).toContain('@import "perceptionui/tailwind.css";');
  expect(manual).toContain('<ComponentSource name="dialog" />');
  expect(await readItemSource("dialog")).toHaveLength(1);
});

test("an unknown item is an error, not an empty block", async () => {
  await expect(readItemSource("nope")).rejects.toThrow(/nope/);
});

describe("Copy page Markdown", () => {
  const mdx = [
    '<BaseUiLink href="https://base-ui.com/react/components/dialog" />',
    "",
    '<ComponentPreview name="dialog-destructive" />',
    "",
    '<Tabs items={["CLI", "Manual"]}>',
    '<Tab value="CLI">',
    "",
    "```npm",
    "npx shadcn@latest add https://perceptionui.dev/r/dialog.json",
    "```",
    "",
    "</Tab>",
    "</Tabs>",
    "",
    '<ComponentSource name="dialog" />',
    "",
    "<PropsTable",
    '  path="src/registry/perception/ui/dialog.tsx"',
    '  name="DialogContentOwnProps"',
    '  baseUi={{ part: "Dialog.Popup", href: "https://base-ui.com/react/components/dialog#popup" }}',
    "/>",
  ].join("\n");

  test("is self-contained: title, real code where the components were, no JSX left", async () => {
    const md = await toCopyMarkdown(mdx, { title: "Dialog", description: "A window." });
    expect(md.startsWith("# Dialog\n\nA window.\n\nBuilt on Base UI: https://base-ui.com/react/components/dialog\n")).toBe(true);
    expect(md).toContain("```tsx title=\"dialog-destructive.tsx\"\n" + readFileSync("src/registry/perception/examples/dialog-destructive.tsx", "utf8"));
    expect(md).toContain("```tsx title=\"dialog.tsx\"\n");
    expect(md).not.toContain("dialog.css");
    expect(md).toContain("`DialogContentOwnProps` in `dialog.tsx`, plus every prop of Base UI's `Dialog.Popup`");
    expect(md).toContain("npx shadcn@latest add https://perceptionui.dev/r/dialog.json");
    expect(md).not.toMatch(/<\/?(ComponentPreview|ComponentSource|PropsTable|BaseUiLink|Tabs?)\b/);
  });

  test("reads the Base UI part however the processed Markdown quotes the object", async () => {
    const tag = '<PropsTable path="src/registry/perception/ui/dialog.tsx" name="DialogContentOwnProps" baseUi={{"part":"Dialog.Popup","href":"x"}} />';
    expect(await toCopyMarkdown(tag, { title: "Dialog" })).toContain("plus every prop of Base UI's `Dialog.Popup`");
  });

  test("turns InstallCommand into a bash block", async () => {
    const md = await toCopyMarkdown('<InstallCommand command="npm install perceptionui" />', { title: "Morph" });
    expect(md).toContain("```bash\nnpm install perceptionui\n```");
    expect(md).not.toContain("<InstallCommand");
  });
});

test("each example loads on its own, so a page downloads only the examples it shows", () => {
  const index = readFileSync("src/components/docs/registry-index.tsx", "utf8");
  expect(index).not.toMatch(/^import [^;]*from "@\/registry\/perception\/examples\//m);
  const examples = registry.items.filter((item) => item.type === "registry:example").map((item) => item.name);
  const lazy = examples.filter((name) => !index.includes(`"${name}": () => import("@/registry/perception/examples/${name}")`));
  expect(lazy).toEqual([]);
});

test("each Customize panel loads on its own", () => {
  const index = readFileSync("src/components/docs/customize/controls-index.ts", "utf8");
  expect(index).not.toMatch(/^import [^;]*from "\.\/[a-z-]+\.controls"/m);
  expect(index).toMatch(/\(\) => import\("\.\/button\.controls"\)/);
});
