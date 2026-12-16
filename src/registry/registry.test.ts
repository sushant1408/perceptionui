import { execFileSync } from "node:child_process";
import { existsSync, mkdtempSync, readdirSync, readFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { registryItemSchema, registrySchema } from "shadcn/schema";
import { expect, test } from "vitest";
import { cn } from "./perception/lib/utils";
import { PATTERNS } from "./patterns";

const registry = () => registrySchema.parse(JSON.parse(readFileSync("registry.json", "utf8")));

test("registry.json is a valid shadcn registry", () => {
  expect(registry).not.toThrow();
  expect(registry().name).toBe("perceptionui");
  expect(registry().homepage).toBe("https://perceptionui.dev");
});

test("every registry file exists", () => {
  const paths = registry().items.flatMap((item) => item.files?.map((file) => file.path) ?? []);
  expect(paths.length).toBeGreaterThan(0);
  for (const path of paths) expect(existsSync(path), path).toBe(true);
});

test("registry files live under the perception style folder", () => {
  for (const item of registry().items)
    for (const file of item.files ?? [])
      expect(file.path).toMatch(/^src\/registry\/perception\/(lib|ui|examples)\/[\w.-]+$/);
});

/** The source with the text of every backtick string blanked, so code shown inside a string isn't read as the file's own. */
const withoutTemplateText = (source: string) => source.replace(/`(?:\\[\s\S]|[^`\\])*`/g, "``");

test("registry files import only packages, siblings or perception paths", () => {
  for (const item of registry().items)
    for (const file of item.files ?? []) {
      if (!/\.tsx?$/.test(file.path)) continue;
      const source = withoutTemplateText(readFileSync(file.path, "utf8"));
      const specifiers = [...source.matchAll(/from\s+["']([^"']+)["']|import\s+["']([^"']+)["']/g)].map(
        (m) => m[1] ?? m[2],
      );
      for (const s of specifiers)
        if (s.startsWith("@/")) expect(s, `${file.path}: ${s}`).toMatch(/^@\/registry\/perception\/(lib|ui)\//);
    }
});

const EXAMPLES = ["dialog-demo", "dialog-destructive", "dialog-nested", "dialog-scroll", "dialog-controlled"];

test("every Dialog example is a registry item", () => {
  const names = registry()
    .items.filter((item) => item.type === "registry:example")
    .map((item) => item.name);
  expect(names).toEqual(expect.arrayContaining(EXAMPLES));
});

/** Examples of a utility from the perceptionui package, not of a component. */
const UTILITY_EXAMPLES = ["scroll-fade-"];
const isUtilityExample = (name: string) => UTILITY_EXAMPLES.some((prefix) => name.startsWith(prefix));

const patternOf = (example: string) => Object.keys(PATTERNS).find((name) => example.startsWith(`${name}-`));

/** The registry:ui item an example belongs to: the longest item name that prefixes it. */
function owner(example: string): string {
  const components = registry()
    .items.filter((item) => item.type === "registry:ui")
    .map((item) => item.name)
    .filter((name) => example.startsWith(`${name}-`))
    .sort((a, b) => b.length - a.length);
  if (!components[0]) throw new Error(`${example} belongs to no component`);
  return components[0];
}

test("an example belongs to the longest component name that prefixes it", () => {
  expect(owner("dialog-demo")).toBe("dialog");
});

test("a pattern is built from real components and has none of its own", () => {
  const names = new Set(registry().items.map((item) => item.name));
  for (const [pattern, components] of Object.entries(PATTERNS)) {
    expect(names.has(pattern), pattern).toBe(false);
    for (const component of components) expect(names.has(component), `${pattern} uses ${component}`).toBe(true);
    expect(registry().items.filter((item) => item.name.startsWith(`${pattern}-`)).length, pattern).toBeGreaterThan(0);
  }
});

test("a utility example is one file that installs the perceptionui package and its CSS", () => {
  const utilities = registry().items.filter((i) => i.type === "registry:example" && isUtilityExample(i.name));
  expect(utilities.map((i) => i.name)).toEqual(
    expect.arrayContaining(["scroll-fade-demo", "scroll-fade-horizontal", "scroll-fade-edges", "scroll-fade-overflow"]),
  );
  for (const item of utilities) {
    expect(item.files, item.name).toHaveLength(1);
    expect(item.files?.[0].path).toBe(`src/registry/perception/examples/${item.name}.tsx`);
    expect(readFileSync(item.files![0].path, "utf8"), item.name).toMatch(/export default function \w+\(\)/);
    expect(item.dependencies, item.name).toEqual(["perceptionui"]);
    expect(Object.keys(item.css ?? {}), item.name).toContain('@import "perceptionui/tailwind.css"');
  }
});

test("every example is one default-exported file that imports its own component", () => {
  for (const item of registry().items.filter((i) => i.type === "registry:example" && !isUtilityExample(i.name))) {
    const pattern = patternOf(item.name);
    const components = pattern ? PATTERNS[pattern] : [owner(item.name)];
    expect(item.files, item.name).toHaveLength(1);
    const [file] = item.files ?? [];
    expect(file.path).toBe(`src/registry/perception/examples/${item.name}.tsx`);
    const source = readFileSync(file.path, "utf8");
    expect(source, item.name).toMatch(/export default function \w+\(\)/);
    for (const component of components) {
      expect(source, item.name).toContain(`from "@/registry/perception/ui/${component}"`);
      expect(item.registryDependencies, item.name).toContain(`https://perceptionui.dev/r/${component}.json`);
    }
    const lucide = (item.dependencies ?? []).includes("lucide-react");
    expect(lucide, `${item.name} lists lucide-react only if it imports it`).toBe(source.includes('from "lucide-react"'));
  }
});

test("every component pins Base UI if it imports it, and depends on utils", () => {
  for (const item of registry().items.filter((i) => i.type === "registry:ui")) {
    const source = (item.files ?? []).map((file) => readFileSync(file.path, "utf8")).join("\n");
    const baseUi = (item.dependencies ?? []).filter((dep) => dep.startsWith("@base-ui/react"));
    expect(baseUi, item.name).toEqual(source.includes('from "@base-ui/react/') ? ["@base-ui/react@1.9.0"] : []);
    const lucide = (item.dependencies ?? []).includes("lucide-react");
    expect(lucide, `${item.name} lists lucide-react only if it imports it`).toBe(source.includes('from "lucide-react"'));
    expect(item.registryDependencies, item.name).toContain("https://perceptionui.dev/r/utils.json");
  }
});

const packageUsers = ["dialog", "alert-dialog", "spinner", "scroll-area", "textarea", "input-group", "skeleton", "marquee"];

test("Textarea and Input Group install the package for their scroll fade", () => {
  for (const name of ["textarea", "input-group"]) {
    const item = registry().items.find((i) => i.name === name)!;
    expect(item.dependencies, name).toContain("perceptionui");
    expect(Object.keys(item.css ?? {}), name).toContain('@import "perceptionui/tailwind.css"');
  }
});

test("only the components that use its utilities depend on the perceptionui package or ship CSS", () => {
  for (const item of registry().items.filter((i) => !packageUsers.includes(i.name) && !isUtilityExample(i.name))) {
    expect(item.dependencies ?? [], item.name).not.toContain("perceptionui");
    expect(item.css, item.name).toBeUndefined();
  }
});

test("the dialog installs one file and the perceptionui package", () => {
  const registry = JSON.parse(readFileSync("registry.json", "utf8"));
  const dialog = registry.items.find((item: { name: string }) => item.name === "dialog");
  expect(dialog.files.map((file: { path: string }) => file.path)).toEqual(["src/registry/perception/ui/dialog.tsx"]);
  expect(dialog.dependencies).toEqual(["@base-ui/react@1.9.0", "lucide-react", "perceptionui"]);
  expect(Object.keys(dialog.css ?? {})).toContain('@import "perceptionui/tailwind.css"');
});

test("the Morph is a shared lib item that Dialog and Alert Dialog install", () => {
  const morph = registry().items.find((i) => i.name === "morph");
  expect(morph?.type).toBe("registry:lib");
  expect(morph?.files?.map((f) => f.path)).toEqual(["src/registry/perception/lib/morph.ts"]);
  for (const name of ["dialog", "alert-dialog"]) {
    const item = registry().items.find((i) => i.name === name);
    expect(item?.registryDependencies, name).toContain("https://perceptionui.dev/r/morph.json");
  }
});

test("the alert dialog installs one file, Base UI and the perceptionui package", () => {
  const item = registry().items.find((i) => i.name === "alert-dialog");
  expect(item?.dependencies).toEqual(["@base-ui/react@1.9.0", "perceptionui"]);
  expect(Object.keys(item?.css ?? {})).toContain('@import "perceptionui/tailwind.css"');
});

test("cn merges conflicting Tailwind classes and drops falsy ones", () => {
  expect(cn("px-2", false && "hidden", "px-4", undefined)).toBe("px-4");
  expect(cn("text-muted-foreground", "text-foreground")).toBe("text-foreground");
});

test("built items match their source files exactly", () => {
  const out = mkdtempSync(join(tmpdir(), "registry-"));
  execFileSync("pnpm", ["exec", "shadcn", "build", "-o", out], { stdio: "pipe" });
  const item = registryItemSchema.parse(JSON.parse(readFileSync(join(out, "utils.json"), "utf8")));
  expect(item.dependencies).toEqual(expect.arrayContaining(["clsx", "tailwind-merge"]));
  expect(item.files?.[0].content).toBe(readFileSync("src/registry/perception/lib/utils.ts", "utf8"));

  const dialog = registryItemSchema.parse(JSON.parse(readFileSync(join(out, "dialog.json"), "utf8")));
  expect(dialog.dependencies).toEqual(["@base-ui/react@1.9.0", "lucide-react", "perceptionui"]);
  expect(dialog.registryDependencies).toEqual([
    "https://perceptionui.dev/r/utils.json",
    "https://perceptionui.dev/r/morph.json",
  ]);
  const files = dialog.files ?? [];
  expect(files.map((f) => f.path)).toEqual([
    "src/registry/perception/ui/dialog.tsx",
  ]);
  for (const file of files) expect(file.content, file.path).toBe(readFileSync(file.path, "utf8"));
}, 60_000);

test("built registry output is not committed", () => {
  expect(readFileSync(".gitignore", "utf8")).toMatch(/^\/public\/r$/m);
});

// Base UI also writes locale-formatted numbers into each slider thumb's aria-valuetext, so every
// slider needs a locale, shown value or not.
test("examples that show a formatted number pin a locale, so the server and the browser render the same text", () => {
  const files = [
    ...readdirSync("src/registry/perception/examples").map((file) => `src/registry/perception/examples/${file}`),
    ...readdirSync("src/components/docs/customize").map((file) => `src/components/docs/customize/${file}`),
  ];
  const unpinned = files.filter((file) => {
    const source = readFileSync(file, "utf8");
    const sliderUnpinned = /\bformat=\{|<SliderValue|<Slider\b/.test(source) && !/\blocale=/.test(source);
    // A NumberField formats every value it shows, so each one pins its own locale.
    const numberFieldUnpinned = [...source.matchAll(/<NumberField\b[^>]*>/g)].some((tag) => !/\blocale=/.test(tag[0]));
    // A Progress formats its value for ProgressValue and aria-valuetext, so each one pins its own locale too.
    const progressUnpinned = [...source.matchAll(/<Progress\b[^>]*>/g)].some((tag) => !/\blocale=/.test(tag[0]));
    return sliderUnpinned || numberFieldUnpinned || progressUnpinned;
  });
  expect(unpinned).toEqual([]);
});

test("every registry dependency is the URL of an item in this registry", () => {
  const names = new Set(registry().items.map((item) => item.name));
  const bad = registry().items.flatMap((item) =>
    (item.registryDependencies ?? [])
      .filter((url) => {
        const name = url.match(/^https:\/\/perceptionui\.dev\/r\/([a-z0-9-]+)\.json$/)?.[1];
        return !name || !names.has(name);
      })
      .map((url) => `${item.name} -> ${url}`),
  );
  expect(bad).toEqual([]);
});

test("example forms handle their own submit, so they never reload the page they're shown on", () => {
  const dir = "src/registry/perception/examples";
  const reloads = readdirSync(dir).filter((file) => {
    const source = readFileSync(`${dir}/${file}`, "utf8");
    const forms = [...source.matchAll(/<(form|Form)\b[^>]*>/g)].map((match) => match[0]);
    return forms.some((tag) => !/\bonSubmit=|\bonFormSubmit=/.test(tag));
  });
  expect(reloads).toEqual([]);
});

test("examples that pass a function to a component are client components, since a server file can't pass one", () => {
  const dir = "src/registry/perception/examples";
  // A render function as children (`{(item) => ...}`) or as a prop (`prop={(x) => ...}`).
  const passesFunction = /\{\([^\n]{0,80}?\)\s*=>/;
  const offenders = readdirSync(dir).filter((file) => {
    const source = readFileSync(`${dir}/${file}`, "utf8");
    return passesFunction.test(withoutTemplateText(source)) && !source.startsWith('"use client";');
  });
  expect(offenders).toEqual([]);
});

test("Dialog examples use the family's Button, Field and Input, not raw elements", () => {
  const files = [
    ...readdirSync("src/registry/perception/examples")
      .filter((file) => file.startsWith("dialog-"))
      .map((file) => `src/registry/perception/examples/${file}`),
    "src/components/docs/customize/dialog.controls.tsx",
  ];
  const raw = files.filter((file) => /<(button|input|label)\b/.test(readFileSync(file, "utf8")));
  expect(raw).toEqual([]);
  const unimported = files.filter((file) => {
    const source = readFileSync(file, "utf8");
    return (
      (/<Button\b/.test(source) && !/from "@\/registry\/perception\/ui\/button"/.test(source)) ||
      (/<Input\b/.test(source) && !/from "@\/registry\/perception\/ui\/input"/.test(source)) ||
      (/<Field\b/.test(source) && !/from "@\/registry\/perception\/ui\/field"/.test(source))
    );
  });
  expect(unimported).toEqual([]);
});

test("component classes are written out in full, since Tailwind only generates classes it can read in the source", () => {
  const files = readdirSync("src/registry/perception/ui")
    .filter((file) => file.endsWith(".tsx") && !file.includes(".test."))
    .map((file) => `src/registry/perception/ui/${file}`);
  // An interpolation inside an arbitrary variant or value, like `has-[${INPUT}:focus-visible]:...`.
  const built = files.filter((file) => /\[[^\]`\n]*\$\{/.test(readFileSync(file, "utf8")));
  expect(built).toEqual([]);
});

const uiSources = () =>
  readdirSync("src/registry/perception/ui")
    .filter((file) => file.endsWith(".tsx") && !file.includes(".test."))
    .map((file) => ({ file, source: readFileSync(`src/registry/perception/ui/${file}`, "utf8") }));

test("a focus ring lights the control's own edge with a faint glow, never a ring floating off it", () => {
  const ringed = uiSources().filter(({ source }) => source.includes("outline-ring"));
  expect(ringed.length).toBeGreaterThan(10);
  const offenders = ringed.flatMap(({ file, source }) => {
    const problems = [];
    if (/(?<![\w-])outline-(2|offset-1|offset-2)\b/.test(source)) problems.push("thick or offset outline");
    for (const part of ["ring-2", "ring-ring/20"]) {
      if (!new RegExp(`focus-visible\\]?:${part.replace(/[/-]/g, "\\$&")}(?![\\w/-])`).test(source)) problems.push(`missing ${part}`);
    }
    return problems.map((problem) => `${file}: ${problem}`);
  });
  expect(offenders).toEqual([]);
});

test("an invalid control keeps its red edge while focused", () => {
  const invalid = uiSources().filter(({ source }) => /(border|ring)-destructive(?![\w/-])/.test(source) && source.includes("outline-ring"));
  const offenders = invalid
    .filter(({ source }) => !/focus-visible\]?:outline-destructive/.test(source) || !/focus-visible\]?:ring-destructive\/20/.test(source))
    .map(({ file }) => file);
  expect(invalid.length).toBeGreaterThan(8);
  expect(offenders).toEqual([]);
});

test("the focus glow is 2px: no component draws a 3px one", () => {
  const offenders = uiSources()
    .filter(({ source }) => /focus-visible\]?:ring-3(?![\w-])/.test(source))
    .map(({ file }) => file);
  expect(offenders).toEqual([]);
});

// The class group (one cn(), className or const) that holds a control's focus ring.
function focusGroups(source: string) {
  const groups: string[] = [];
  for (let at = source.indexOf("outline-ring"); at !== -1; at = source.indexOf("outline-ring", at + 1)) {
    const start = Math.max(...["cn(", "merge(", "className=", "const "].map((marker) => source.lastIndexOf(marker, at)));
    const end = source.indexOf("\n", at);
    groups.push(source.slice(start, end === -1 ? undefined : end));
  }
  return groups;
}

test("focus blooms: the edge rests invisible, then the edge and glow fade and grow in", () => {
  const offenders = uiSources().flatMap(({ file, source }) =>
    focusGroups(source).flatMap((group) => {
      const problems = [];
      for (const part of ["outline-1", "-outline-offset-1", "outline-transparent"]) {
        if (!new RegExp(`(?<![\\w:-])${part}(?![\\w/-])`).test(group)) problems.push(`no resting ${part}`);
      }
      const transition = group.match(/transition-\[([^\]]*)\]/)?.[1].split(",") ?? [];
      for (const property of ["outline-color", "box-shadow"]) {
        if (!transition.includes(property)) problems.push(`does not transition ${property}`);
      }
      if (/(?<![\w:-])outline-none(?![\w-])/.test(group)) problems.push("outline-none at rest");
      return problems.map((problem) => `${file}: ${problem} in ${group.slice(0, 60)}`);
    }),
  );
  expect(offenders).toEqual([]);
});

// The site removes Tailwind's default palette (src/app/reset-colors.css), but copied examples run in
// projects that have it. Every palette color an example uses is put back, with Tailwind's own value.
test("every Tailwind palette color an example uses is defined on the site", () => {
  const palette = "red|orange|amber|yellow|lime|green|emerald|teal|cyan|sky|blue|indigo|violet|purple|fuchsia|pink|rose|slate|gray|zinc|neutral|stone";
  const used = new Set<string>();
  for (const file of readdirSync("src/registry/perception/examples")) {
    const source = readFileSync(`src/registry/perception/examples/${file}`, "utf8");
    for (const match of source.matchAll(new RegExp(`(?<![\\w-])(?:[a-z]+-)+?(${palette})-(\\d{2,3})(?![\\w])`, "g"))) {
      used.add(`--color-${match[1]}-${match[2]}`);
    }
  }
  const defined = readFileSync("src/app/reset-colors.css", "utf8");
  expect([...used].filter((name) => !defined.includes(`${name}:`))).toEqual([]);
});

// A server component can't pass a function to a client component. A registry file without "use client"
// that renders a Base UI part (all client modules) must pass a string className unless it was given a
// function, as Button does, or a page that renders it on the server throws.
test("registry components without 'use client' never always pass a function className to Base UI", () => {
  const dir = "src/registry/perception/ui";
  const offenders = readdirSync(dir)
    .filter((file) => file.endsWith(".tsx") && !file.includes(".test."))
    .filter((file) => {
      const source = readFileSync(`${dir}/${file}`, "utf8");
      return !/^\s*["']use client["']/.test(source) && /from "@base-ui\/react\//.test(source) && /className=\{\s*\(/.test(source);
    });
  expect(offenders).toEqual([]);
});

test("the spinner installs one file, Lucide and the perceptionui package", () => {
  const item = registry().items.find((i) => i.name === "spinner");
  expect(item?.dependencies).toEqual(["lucide-react", "perceptionui"]);
  expect(Object.keys(item?.css ?? {})).toContain('@import "perceptionui/tailwind.css"');
});

test("third-party libraries are pinned exactly, and listed only where imported", () => {
  const pinned: Record<string, string> = {
    shiki: "shiki@4.6.1",
    "react-day-picker": "react-day-picker@10.0.3",
    "react-resizable-panels": "react-resizable-panels@4.27.3",
    "embla-carousel-react": "embla-carousel-react@8.6.0",
    "embla-carousel-autoplay": "embla-carousel-autoplay@8.6.0",
    "embla-carousel-wheel-gestures": "embla-carousel-wheel-gestures@8.1.0",
    culori: "culori@4.0.2",
  };
  for (const item of registry().items) {
    const source = (item.files ?? []).map((file) => readFileSync(file.path, "utf8")).join("\n");
    for (const [lib, spec] of Object.entries(pinned)) {
      const imports = new RegExp(`from "${lib}(/[^"]*)?"`).test(source);
      const listed = (item.dependencies ?? []).filter((dep) => dep === lib || dep.startsWith(`${lib}@`));
      expect(listed, `${item.name}: ${lib}`).toEqual(imports ? [spec] : []);
    }
  }
  const pkg = JSON.parse(readFileSync("package.json", "utf8"));
  expect(pkg.dependencies.shiki).toBe("4.6.1");
  expect(pkg.dependencies["react-day-picker"]).toBe("10.0.3");
  expect(pkg.dependencies["react-resizable-panels"]).toBe("4.27.3");
  expect(pkg.dependencies["embla-carousel-react"]).toBe("8.6.0");
  // Carousel runs its own autoplay timer: the plugin restarts the wait after every pause.
  expect(pkg.dependencies["embla-carousel-autoplay"]).toBeUndefined();
  expect(pkg.dependencies["embla-carousel-wheel-gestures"]).toBe("8.1.0");
  expect(pkg.dependencies.culori).toBe("4.0.2");
  expect(pkg.devDependencies["@types/culori"]).toBe("4.0.1");
});

test("items that import culori list its types as a pinned dev dependency", () => {
  const items = registry().items.filter((item) =>
    (item.files ?? []).some((file) => /from "culori(\/[^"]*)?"/.test(readFileSync(file.path, "utf8"))),
  );
  expect(items.map((item) => item.name)).toEqual(["color"]);
  for (const item of items) expect((item as { devDependencies?: string[] }).devDependencies, item.name).toEqual(["@types/culori@4.0.1"]);
});

test("registry code formats dates with Intl, never date-fns", () => {
  const offenders = registry()
    .items.flatMap((item) => (item.files ?? []).map((file) => file.path))
    .filter((path) => /from "(date-fns|@date-fns\/[^"]+)(\/[^"]*)?"/.test(readFileSync(path, "utf8")));
  expect(offenders).toEqual([]);
});

test("registry code never reads a palette color variable, which Tailwind only emits when a class uses it", () => {
  const dirs = ["src/registry/perception/ui", "src/registry/perception/examples"];
  const offenders = dirs.flatMap((dir) =>
    readdirSync(dir)
      .filter((file) => file.endsWith(".tsx") && !file.includes(".test."))
      .filter((file) => /var\(--color-[a-z]+-\d+\)/.test(readFileSync(`${dir}/${file}`, "utf8")))
      .map((file) => `${dir}/${file}`),
  );
  expect(offenders).toEqual([]);
});
