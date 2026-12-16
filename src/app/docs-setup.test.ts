import { existsSync, readdirSync, readFileSync } from "node:fs";
import { describe, expect, test } from "vitest";
import { PATTERNS } from "@/registry/patterns";
import { themeScript } from "@/registry/perception/lib/theme-provider";

const css = readFileSync("src/app/globals.css", "utf8");

test("docs use the shadcn bridge and no Fumadocs color preset", () => {
  expect(css).toMatch(
    /@import "tailwindcss";[\s\S]*@import "fumadocs-ui\/css\/shadcn\.css";[\s\S]*@import "fumadocs-ui\/css\/preset\.css";/,
  );
  expect(css).not.toMatch(
    /fumadocs-ui\/css\/(neutral|black|vitepress|dusk|catppuccin|ocean|purple|solar|emerald|ruby|aspen)\.css/,
  );
});

test("Tailwind's default colors are cleared before Fumadocs registers its own", () => {
  // Clearing after Fumadocs would also wipe its --color-fd-* theme colors and break the build.
  expect(css).toMatch(/@import "tailwindcss";\s*@import "perceptionui\/tailwind\.css";\s*@import "\.\/reset-colors\.css";\s*@import "fumadocs-ui/);
  expect(readFileSync("src/app/reset-colors.css", "utf8")).toMatch(/@theme\s*\{\s*--color-\*:\s*initial;\s*\}/);
  expect(css).not.toContain("--color-*: initial");
});

test("Fumadocs' theme provider is off", () => {
  expect(readFileSync("src/app/layout.tsx", "utf8")).toMatch(/theme=\{\{\s*enabled:\s*false\s*\}\}/);
});

test.each(["index.mdx", "installation.mdx"])("%s has a title and description", (file) => {
  const frontmatter =
    readFileSync(`content/docs/${file}`, "utf8").match(/^---\n([\s\S]*?)\n---/)?.[1] ?? "";
  expect(frontmatter).toMatch(/^title: .+/m);
  expect(frontmatter).toMatch(/^description: .+/m);
});

test("Fumadocs' primary is the text-safe brand color, since it colors active links and the TOC", () => {
  // shadcn's primary is a fill (pale lime in light mode, ~2:1 as text); brand passes AA as text.
  const override = css.match(/:root,\s*\.dark\s*\{([^}]*)\}/)?.[1] ?? "";
  expect(override).toMatch(/--color-fd-primary:\s*var\(--brand\);/);
  expect(override).toMatch(/--color-fd-primary-foreground:\s*var\(--background\);/);
});

test("with reduced motion, Fumadocs' drawer, dialogs and popovers fade instead of sliding or scaling", () => {
  const block = css.match(/@media \(prefers-reduced-motion: reduce\)\s*\{\s*:root\s*\{([^}]*)\}/)?.[1] ?? "";
  for (const name of ["sidebar", "dialog", "popover"]) {
    expect(block).toMatch(new RegExp(`--animate-fd-${name}-in:\\s*fd-fade-in 150ms ease-out;`));
    expect(block).toMatch(new RegExp(`--animate-fd-${name}-out:\\s*fd-fade-out 150ms ease-out;`));
  }
  expect(block).toMatch(/--animate-fd-roll-in:\s*fd-fade-in 150ms ease-out;/);
});

test("with reduced motion, the docs layout transitions only fade and recolor, never move", () => {
  const media = css.match(/@media \(prefers-reduced-motion: reduce\)\s*\{([\s\S]*?)\n\}/)?.[1] ?? "";
  const rule = media.match(/#nd-docs-layout,\s*#nd-docs-layout \*\s*\{([^}]*)\}/)?.[1] ?? "";
  const props = rule.match(/transition-property:\s*([^;!]+)/)?.[1].split(",").map((p) => p.trim()) ?? [];
  expect(rule).toMatch(/!important/);
  expect(props).toEqual(expect.arrayContaining(["opacity", "color", "background-color"]));
  for (const moving of ["transform", "translate", "scale", "height", "width", "--fd-sidebar-col", "inset-block", "clip-path"]) {
    expect(props).not.toContain(moving);
  }
});

test("the global focus ring sits in the base layer, so a component's own focus style wins", () => {
  // Unlayered, it beat every utility, e.g. Fumadocs' outline-hidden on the search field.
  const layered = css.match(/@layer base\s*\{([\s\S]*?)\n\}/)?.[1] ?? "";
  expect(layered).toMatch(/:focus-visible\s*\{\s*outline: 1px solid var\(--ring\);/);
  const unlayered = css.replace(/@layer base\s*\{[\s\S]*?\n\}/, "");
  expect(unlayered).not.toMatch(/(^|\n):focus-visible\s*\{/);
});

test("a link wrapping the logo gets rounded corners, so its focus ring is not a square", () => {
  // The docs nav title is Fumadocs' own <a>, which takes no class from us.
  const layered = css.match(/@layer base\s*\{([\s\S]*?)\n\}/)?.[1] ?? "";
  expect(layered).toMatch(/a:has\(> \[data-logo\]\)\s*\{\s*border-radius: var\(--radius-md\);/);
});

describe("the Dialog page", () => {
  const page = readFileSync("content/docs/components/dialog.mdx", "utf8");
  const registry = JSON.parse(readFileSync("registry.json", "utf8")) as { items: { name: string; type: string }[] };

  test("has a title and every section, in order", () => {
    expect(page).toMatch(/^---\ntitle: Dialog\n/);
    const headings = [...page.matchAll(/^## (.+)$/gm)].map((match) => match[1]);
    expect(headings).toEqual(["Installation", "Usage", "Composition", "Examples", "API reference", "Accessibility"]);
  });

  test("shows the demo with its Customize panel, the install command and the source", () => {
    expect(page).toMatch(/<ComponentPreview name="dialog-demo" controls="dialog"/);
    expect(page).toContain('<InstallCommand command="npx shadcn@latest add https://perceptionui.dev/r/dialog.json" />');
    expect(page).toContain('<ComponentSource name="dialog"');
    expect(page).toMatch(/<PropsTable[^>]*name="DialogContentOwnProps"/);
  });

  test("previews every Dialog example", () => {
    for (const item of registry.items.filter((entry) => entry.type === "registry:example" && entry.name.startsWith("dialog-"))) {
      expect(page).toContain(`<ComponentPreview name="${item.name}"`);
    }
  });

  test("the docs keep processed markdown for Copy page", () => {
    expect(readFileSync("src/lib/source.ts", "utf8")).toMatch(/includeProcessedMarkdown:\s*true/);
  });
});

describe("the Morph page", () => {
  const json = (path: string) => JSON.parse(readFileSync(path, "utf8"));
  const read = (path: string) => (existsSync(path) ? readFileSync(path, "utf8") : "");
  const page = read("content/docs/utilities/morph.mdx");
  const section = (name: string) => {
    const start = page.indexOf(`## ${name}\n`);
    const next = page.indexOf("\n## ", start + 1);
    return start < 0 ? "" : page.slice(start, next < 0 ? undefined : next);
  };

  test("Utilities follows Components in the docs tree and holds the Morph", () => {
    expect(json("content/docs/meta.json").pages).toEqual(["index", "installation", "dark-mode", "components", "utilities"]);
    expect(json("content/docs/utilities/meta.json")).toEqual({ title: "Utilities", pages: ["morph", "scroll-fade"] });
  });

  test("has a title, a one-line description, the demo and every section, in order", () => {
    expect(page).toMatch(/^---\ntitle: Morph\ndescription: [^\n]+\n---/);
    expect(page).toContain('<ComponentPreview name="dialog-demo" replay />');
    const headings = [...page.matchAll(/^## (.+)$/gm)].map((match) => match[1]);
    expect(headings).toEqual(["Installation", "Usage", "Variables", "Notes"]);
  });

  test("Usage names the three utilities and Variables names all ten variables", () => {
    for (const name of ["morph", "morph-surface", "morph-content"]) expect(section("Usage")).toContain(`\`${name}\``);
    const variables = [
      "--morph-x", "--morph-y", "--morph-w", "--morph-h", "--morph-radius", "--morph-from",
      "--morph-duration-enter", "--morph-duration-exit", "--morph-ease", "--morph-surface-radius",
    ];
    for (const name of variables) expect(section("Variables")).toContain(`\`${name}\``);
  });

  test("Installation shows the package and the import, here and on the Installation page", () => {
    for (const text of [section("Installation"), read("content/docs/installation.mdx")]) {
      expect(text).toContain("npm install perceptionui");
      expect(text).toContain('@import "perceptionui/tailwind.css";');
    }
  });
});

test("code in a docs table's first column never breaks mid-name", () => {
  expect(css).toMatch(/\.prose\s+td:first-child\s+code\s*\{[^}]*white-space:\s*nowrap/);
});

describe("every component page", () => {
  const dir = "content/docs/components";
  const pages = readdirSync(dir)
    .filter((file) => file.endsWith(".mdx"))
    .map((file) => file.replace(/\.mdx$/, ""));
  const registry = JSON.parse(readFileSync("registry.json", "utf8")) as { items: { name: string; type: string }[] };
  const components = registry.items.filter((item) => item.type === "registry:ui").map((item) => item.name);
  /** The component an example belongs to: the longest component name that prefixes it. */
  const owner = (example: string) =>
    components.filter((name) => example.startsWith(`${name}-`)).sort((a, b) => b.length - a.length)[0];
  const ORDER = ["Installation", "Usage", "Composition", "Examples", "API reference", "Accessibility"];
  const REQUIRED = ["Installation", "Usage", "API reference", "Accessibility"];
  // A pattern has no component, so no props table and no source of its own.
  const REQUIRED_FOR_PATTERN = ["Installation", "Usage", "Accessibility"];

  test.each(pages)("%s has a title, a description and its sections in order", (name) => {
    const page = readFileSync(`${dir}/${name}.mdx`, "utf8");
    // Options such as `full: true` (no table of contents, for wide previews) may follow the description.
    expect(page).toMatch(/^---\ntitle: [^\n]+\ndescription: [^\n]+\n(?:[a-z]+: [^\n]+\n)*---/);
    const headings = [...page.matchAll(/^## (.+)$/gm)].map((match) => match[1]);
    for (const heading of PATTERNS[name] ? REQUIRED_FOR_PATTERN : REQUIRED) expect(headings, name).toContain(heading);
    expect(headings, name).toEqual(ORDER.filter((heading) => headings.includes(heading)));
  });

  test.each(pages)("%s shows its demo, the install command and the source", (name) => {
    const page = readFileSync(`${dir}/${name}.mdx`, "utf8");
    expect(page).toContain(`<ComponentPreview name="${name}-demo"`);
    if (PATTERNS[name]) {
      // A pattern installs the components it's built from, in one command.
      const urls = PATTERNS[name].map((component) => `https://perceptionui.dev/r/${component}.json`).join(" ");
      expect(page).toContain(`<InstallCommand command="npx shadcn@latest add ${urls}" />`);
      expect(page).not.toContain("<ComponentSource");
      return;
    }
    expect(page).toContain(`<InstallCommand command="npx shadcn@latest add https://perceptionui.dev/r/${name}.json" />`);
    expect(page).toContain(`<ComponentSource name="${name}"`);
  });

  test.each(pages)("%s previews every example it owns", (name) => {
    const page = readFileSync(`${dir}/${name}.mdx`, "utf8");
    const examples = registry.items.filter(
      (item) => item.type === "registry:example" && (PATTERNS[name] ? item.name.startsWith(`${name}-`) : owner(item.name) === name),
    );
    expect(examples.length, name).toBeGreaterThan(0);
    for (const example of examples) expect(page).toContain(`<ComponentPreview name="${example.name}"`);
  });

  test("the Components nav lists every page alphabetically", () => {
    const nav = JSON.parse(readFileSync(`${dir}/meta.json`, "utf8")) as { pages: string[] };
    expect(nav.pages).toEqual([...pages].sort());
  });
});

describe("the Scroll Fade page", () => {
  const read = (path: string) => (existsSync(path) ? readFileSync(path, "utf8") : "");
  const page = read("content/docs/utilities/scroll-fade.mdx");
  const section = (name: string) => {
    const start = page.indexOf(`## ${name}\n`);
    const next = page.indexOf("\n## ", start + 1);
    return start < 0 ? "" : page.slice(start, next < 0 ? undefined : next);
  };

  test("has a title, a one-line description, the demo and every section, in order", () => {
    expect(page).toMatch(/^---\ntitle: Scroll Fade\ndescription: [^\n]+\n---/);
    expect(page).toContain('<ComponentPreview name="scroll-fade-demo" />');
    const headings = [...page.matchAll(/^## (.+)$/gm)].map((match) => match[1]);
    expect(headings).toEqual(["Installation", "Usage", "Examples", "Notes"]);
  });

  test("Usage names every utility", () => {
    const utilities = [
      "scroll-fade", "scroll-fade-y", "scroll-fade-x", "scroll-fade-t", "scroll-fade-b", "scroll-fade-l",
      "scroll-fade-r", "scroll-fade-s", "scroll-fade-e", "scroll-fade-<number>", "scroll-fade-[<length>]", "scroll-fade-none",
    ];
    for (const name of utilities) expect(section("Usage"), name).toContain(`\`${name}\``);
  });

  test("Installation shows the package and the import", () => {
    expect(section("Installation")).toContain("npm install perceptionui");
    expect(section("Installation")).toContain('@import "perceptionui/tailwind.css";');
  });

  test("every example is on the page", () => {
    for (const name of ["scroll-fade-demo", "scroll-fade-horizontal", "scroll-fade-edges", "scroll-fade-overflow"]) {
      expect(page, name).toContain(`<ComponentPreview name="${name}" />`);
    }
  });
});

test("previews offer Replay only where there is an entrance to replay: the Morph's", () => {
  const morphPages = ["dialog.mdx", "alert-dialog.mdx"];
  for (const file of [...morphPages.map((f) => `content/docs/components/${f}`), "content/docs/utilities/morph.mdx"]) {
    const previews = readFileSync(file, "utf8").match(/<ComponentPreview [^>]*\/>/g) ?? [];
    for (const preview of previews) expect(preview, file).toContain(" replay");
  }
  for (const file of readdirSync("content/docs/components").filter((f) => f.endsWith(".mdx") && !morphPages.includes(f))) {
    expect(readFileSync(`content/docs/components/${file}`, "utf8"), file).not.toMatch(/<ComponentPreview [^>]* replay/);
  }
});

test("pages use InstallCommand, not npm fences", () => {
  const files = readdirSync("content/docs", { recursive: true, encoding: "utf8" }).filter((file) => file.endsWith(".mdx"));
  const fenced = files.filter((file) => readFileSync(`content/docs/${file}`, "utf8").includes("```npm"));
  expect(fenced).toEqual([]);
});

// shadcn's examples for each component, plus Base UI's for the two shadcn doesn't document
// (Number Field and Autocomplete).
const requiredExamples: Record<string, string[]> = {
  sidebar: [
    "sidebar-demo",
    "sidebar-usage",
    "sidebar-controlled",
    "sidebar-header",
    "sidebar-footer",
    "sidebar-content",
    "sidebar-group",
    "sidebar-menu",
    "sidebar-menu-button",
    "sidebar-menu-action",
    "sidebar-menu-sub",
    "sidebar-menu-badge",
    "sidebar-menu-skeleton",
    "sidebar-trigger",
    "sidebar-rail",
    "sidebar-inset",
    "sidebar-floating",
    "sidebar-offcanvas",
  ],
  "navigation-menu": ["navigation-menu-demo", "navigation-menu-link"],
  button: [
    "button-demo",
    "button-variants",
    "button-sizes",
    "button-with-icon",
    "button-icon",
    "button-rounded",
    "button-spinner",
    "button-as-link",
  ],
  "button-group": [
    "button-group-demo",
    "button-group-orientation",
    "button-group-sizes",
    "button-group-nested",
    "button-group-separator",
    "button-group-split",
    "button-group-input",
    "button-group-input-group",
    "button-group-dropdown",
    "button-group-select",
    "button-group-popover",
  ],
  input: [
    "input-demo",
    "input-basic",
    "input-field",
    "input-field-group",
    "input-disabled",
    "input-invalid",
    "input-file",
    "input-inline",
    "input-grid",
    "input-required",
    "input-badge",
    "input-group-tooltip",
    "input-button-group",
  ],
  "input-group": [
    "input-group-demo",
    "input-group-icon",
    "input-group-align",
    "input-group-text",
    "input-group-button",
    "input-group-kbd",
    "input-group-spinner",
    "input-group-textarea",
    "input-group-code",
    "input-group-dropdown",
  ],
  field: [
    "field-demo",
    "field-input",
    "field-textarea",
    "field-slider",
    "field-checkbox",
    "field-radio",
    "field-switch",
    "field-choice-card",
    "field-group",
    "field-responsive",
    "field-select",
    "field-combobox",
    "field-dropdown",
    "field-popover",
  ],
  textarea: ["textarea-demo", "textarea-limit", "textarea-field", "textarea-disabled", "textarea-invalid", "textarea-button"],
  label: ["label-demo", "label-field"],
  popover: ["popover-demo", "popover-align", "popover-form"],
  select: ["select-demo", "select-align-item", "select-groups", "select-scrollable", "select-disabled", "select-invalid"],
  "dropdown-menu": [
    "dropdown-menu-demo",
    "dropdown-menu-submenu",
    "dropdown-menu-shortcuts",
    "dropdown-menu-icons",
    "dropdown-menu-checkboxes",
    "dropdown-menu-checkboxes-icons",
    "dropdown-menu-radio-group",
    "dropdown-menu-radio-icons",
    "dropdown-menu-destructive",
    "dropdown-menu-account",
    "dropdown-menu-complex",
  ],
  combobox: [
    "combobox-demo",
    "combobox-multiple",
    "combobox-clear",
    "combobox-groups",
    "combobox-custom-items",
    "combobox-invalid",
    "combobox-disabled",
    "combobox-auto-highlight",
    "combobox-popup",
    "combobox-input-group",
  ],
  autocomplete: [
    "autocomplete-demo",
    "autocomplete-async",
    "autocomplete-inline",
    "autocomplete-grouped",
    "autocomplete-limit",
    "autocomplete-auto-highlight",
  ],
  "input-otp": [
    "input-otp-demo",
    "input-otp-pattern",
    "input-otp-separator",
    "input-otp-disabled",
    "input-otp-controlled",
    "input-otp-invalid",
    "input-otp-four-digits",
    "input-otp-alphanumeric",
    "input-otp-form",
  ],
  "number-field": [
    "number-field-demo",
    "number-field-currency",
    "number-field-percent",
    "number-field-min-max",
    "number-field-scrub",
    "number-field-disabled",
    "number-field-invalid",
  ],
  card: [
    "card-demo",
    "card-small",
    "card-spacing",
    "card-edge-to-edge",
    "card-image",
  ],
  "aspect-ratio": ["aspect-ratio-demo", "aspect-ratio-square", "aspect-ratio-portrait"],
  image: ["image-demo", "image-ratio", "image-fallback", "image-caption"],
  highlight: ["highlight-demo", "highlight-search", "highlight-multiple", "highlight-custom"],
  calendar: ["calendar-demo", "calendar-timezone", "calendar-basic", "calendar-range", "calendar-dropdown", "calendar-presets", "calendar-datetime", "calendar-booked", "calendar-cell-size", "calendar-week-numbers"],
  "date-picker": ["date-picker-demo", "date-picker-basic", "date-picker-range", "date-picker-dob", "date-picker-input", "date-picker-time"],
  editable: ["editable-demo", "editable-buttons", "editable-dblclick", "editable-multiline", "editable-validation", "editable-heading"],
  "password-input": ["password-input-demo", "password-input-field", "password-input-no-toggle", "password-input-new", "password-input-controlled", "password-input-sign-in"],
  rating: ["rating-demo", "rating-readonly", "rating-half", "rating-sizes", "rating-icon", "rating-form", "rating-summary"],
  pagination: ["pagination-demo", "pagination-simple", "pagination-icons"],
  "code-block": ["code-block-demo", "code-block-filename", "code-block-line-numbers", "code-block-highlight", "code-block-tabs", "code-block-wrap"],
  "color-picker": ["color-picker-demo", "color-picker-popover", "color-picker-minimal", "color-picker-no-alpha", "color-picker-formats", "color-picker-swatches", "color-picker-form", "color-picker-controlled", "color-picker-gradient", "color-picker-gradient-only", "color-picker-compact"],
  "tree-view": ["tree-view-demo", "tree-view-single", "tree-view-multiple", "tree-view-controlled", "tree-view-lazy", "tree-view-disabled", "tree-view-icons", "tree-view-no-chevron"],
  carousel: ["carousel-demo", "carousel-sizes", "carousel-spacing", "carousel-orientation", "carousel-api", "carousel-autoplay", "carousel-dots", "carousel-wheel"],
  marquee: ["marquee-demo", "marquee-logos", "marquee-testimonials", "marquee-vertical", "marquee-text", "marquee-images"],
  resizable: ["resizable-demo", "resizable-vertical", "resizable-handle"],
  separator: [
    "separator-demo",
    "separator-vertical",
    "separator-menu",
    "separator-list",
    "separator-dashed",
    "separator-dotted",
  ],
  skeleton: [
    "skeleton-demo",
    "skeleton-avatar",
    "skeleton-card",
    "skeleton-text",
    "skeleton-form",
    "skeleton-table",
    "skeleton-wave",
    "skeleton-shimmer",
  ],
  avatar: [
    "avatar-demo",
    "avatar-basic",
    "avatar-badge",
    "avatar-badge-icon",
    "avatar-group",
    "avatar-group-count",
    "avatar-group-icon",
    "avatar-sizes",
    "avatar-dropdown",
  ],
  alert: [
    "alert-demo",
    "alert-basic",
    "alert-destructive",
    "alert-action",
    "alert-colors",
  ],
  progress: [
    "progress-demo",
    "progress-label",
    "progress-controlled",
    "progress-indeterminate",
    "progress-circular",
  ],
  breadcrumb: [
    "breadcrumb-demo",
    "breadcrumb-basic",
    "breadcrumb-separator",
    "breadcrumb-dropdown",
    "breadcrumb-collapsed",
    "breadcrumb-link",
  ],
  empty: [
    "empty-demo",
    "empty-outline",
    "empty-background",
    "empty-avatar",
    "empty-avatar-group",
    "empty-input-group",
  ],
  item: [
    "item-demo",
    "item-variant",
    "item-size",
    "item-icon",
    "item-avatar",
    "item-image",
    "item-group",
    "item-header",
    "item-link",
    "item-dropdown",
  ],
  table: [
    "table-demo",
    "table-footer",
    "table-actions",
  ],
  tabs: [
    "tabs-demo",
    "tabs-active-label",
    "tabs-line",
    "tabs-vertical",
    "tabs-disabled",
    "tabs-icons",
  ],
  collapsible: [
    "collapsible-demo",
    "collapsible-controlled",
    "collapsible-basic",
    "collapsible-settings",
    "collapsible-file-tree",
  ],
  accordion: [
    "accordion-demo",
    "accordion-basic",
    "accordion-multiple",
    "accordion-disabled",
    "accordion-borders",
    "accordion-card",
    "accordion-icons",
    "accordion-leading-icons",
  ],
  "scroll-area": [
    "scroll-area-demo",
    "scroll-area-horizontal",
    "scroll-area-no-fade",
  ],
  "alert-dialog": [
    "alert-dialog-demo",
    "alert-dialog-basic",
    "alert-dialog-small",
    "alert-dialog-media",
    "alert-dialog-small-media",
    "alert-dialog-destructive",
  ],
  drawer: [
    "drawer-demo",
    "drawer-swipe-handle",
    "drawer-position",
    "drawer-nested",
    "drawer-non-modal",
    "drawer-snap-points",
    "drawer-responsive",
    "drawer-floating",
  ],
  sheet: [
    "sheet-demo",
    "sheet-side",
    "sheet-no-close-button",
    "sheet-floating",
  ],
  "hover-card": [
    "hover-card-demo",
    "hover-card-basic",
    "hover-card-trigger-delays",
    "hover-card-sides",
    "hover-card-positioning",
  ],
  "context-menu": [
    "context-menu-demo",
    "context-menu-basic",
    "context-menu-submenu",
    "context-menu-shortcuts",
    "context-menu-groups",
    "context-menu-icons",
    "context-menu-checkboxes",
    "context-menu-radio",
    "context-menu-destructive",
    "context-menu-sides",
  ],
  spinner: [
    "spinner-demo",
    "spinner-sizes",
    "spinner-button",
    "spinner-arc",
    "spinner-ticks",
    "spinner-dots",
    "spinner-bars",
    "spinner-pulse",
    "spinner-grid",
    "spinner-icons",
  ],
  tooltip: [
    "tooltip-demo",
    "tooltip-side",
    "tooltip-shortcut",
    "tooltip-arrow",
    "tooltip-disabled",
  ],
};

const shownExamples = (mdx: string) => [...mdx.matchAll(/<ComponentPreview name="([^"]+)"/g)].map((match) => match[1]);

test.each(Object.entries(requiredExamples))("the %s page shows shadcn's examples", (page, names) => {
  const shown = shownExamples(readFileSync(`content/docs/components/${page}.mdx`, "utf8"));
  expect(names.filter((name) => !shown.includes(name))).toEqual([]);
});

test("a framed example counts as shown", () => {
  expect(shownExamples('<ComponentPreview name="sidebar-demo" framed />')).toEqual(["sidebar-demo"]);
});

test("every framed preview in the docs is in framedExamples, and every entry is shown", async () => {
  const { framedExamples } = await import("@/components/docs/framed-examples");
  const framed = readdirSync("content/docs/components")
    .flatMap((file) => [...readFileSync(`content/docs/components/${file}`, "utf8").matchAll(/<ComponentPreview name="([^"]+)"[^>]*\bframed\b/g)])
    .map((match) => match[1])
    .sort();
  expect(framed).toEqual(Object.keys(framedExamples).sort());
});

test("a docs page renders its content in the first paint, with no loading skeleton", () => {
  // Every docs page is built ahead of time, so a Suspense fallback only delays content that is
  // already in the HTML: React reveals streamed boundaries no sooner than 300ms after first paint.
  const page = readFileSync("src/app/docs/[[...slug]]/page.tsx", "utf8");
  expect(page).not.toMatch(/<Suspense|Skeleton/);
  expect(page).toMatch(/^export const instant = false;$/m);
});

test("a framed preview renders in its first paint, without the instant-shell warning", () => {
  // Every preview is built ahead of time from framedExamples, so blocking on params costs nothing.
  const page = readFileSync("src/app/preview/[name]/page.tsx", "utf8");
  expect(page).not.toMatch(/<Suspense/);
  expect(page).toMatch(/^export const instant = false;$/m);
});

test("every Fumadocs link is a DocsLink, which warms a page when it's pointed at", () => {
  const layout = readFileSync("src/app/layout.tsx", "utf8");
  expect(layout).toMatch(/<RootProvider[^>]*components=\{\{ Link: DocsLink \}\}/);
});

test("every sidebar example can be opened on a phone", () => {
  const dir = "src/registry/perception/examples";
  for (const file of readdirSync(dir).filter((name) => name.startsWith("sidebar-"))) {
    expect(readFileSync(`${dir}/${file}`, "utf8"), file).toContain("<SidebarTrigger");
  }
});

test("the sidebar docs cover SidebarPin and reading the cookie under Cache Components", () => {
  const page = readFileSync("content/docs/components/sidebar.mdx", "utf8");
  expect(page).toMatch(/### SidebarPin/);
  expect(page).toMatch(/cacheComponents[\s\S]{0,200}<Suspense>/);
  const nav = readFileSync("content/docs/components/navigation-menu.mdx", "utf8");
  expect(nav).not.toContain("Two-column panels that become one column below 500px");
});

test("navigation menu demo panels never outgrow a 500 to 560px screen", () => {
  const demo = readFileSync("src/registry/perception/examples/navigation-menu-demo.tsx", "utf8");
  expect(demo).not.toMatch(/w-\[520px\]/);
  expect(demo).toContain("min-[500px]:w-[min(520px,calc(100vw-1.5rem))]");
});

test.each(["textarea", "input-group"])("the %s page installs the package for its scroll fade", (name) => {
  const page = readFileSync(`content/docs/components/${name}.mdx`, "utf8");
  expect(page).toContain("npm install @base-ui/react@1.9.0 perceptionui");
  expect(page).toContain('@import "perceptionui/tailwind.css";');
});

test("the Skeleton page installs the package, offers the variants and names Shimmer's two costs", () => {
  const page = readFileSync("content/docs/components/skeleton.mdx", "utf8");
  const installation = page.slice(page.indexOf("## Installation"), page.indexOf("## Usage"));
  expect(installation).toContain("npm install perceptionui");
  expect(installation).toContain('@import "perceptionui/tailwind.css";');
  expect(page).toContain('<ComponentPreview name="skeleton-demo" controls="skeleton" />');
  expect(page).toContain("repaints");
  expect(page).toContain("iOS Safari");
  expect(page).toContain("transformed");
  expect(page).toContain("SkeletonGroup");
});

describe("the Dark mode guides", () => {
  const dir = "content/docs/dark-mode";
  const read = (name: string) => (existsSync(`${dir}/${name}.mdx`) ? readFileSync(`${dir}/${name}.mdx`, "utf8") : "");
  const guides = ["next", "react-router", "vite", "tanstack-start", "astro"];

  test("sit after Installation, with an overview and one guide per framework", () => {
    expect(JSON.parse(readFileSync(`${dir}/meta.json`, "utf8"))).toEqual({ title: "Dark mode", pages: ["index", ...guides] });
  });

  test.each(["index", ...guides])("%s has a title and a one-line description", (name) => {
    expect(read(name)).toMatch(/^---\ntitle: [^\n]+\ndescription: [^\n]+\n---/);
  });

  test.each(guides)("%s connects the Theme Switcher", (name) => {
    expect(read(name)).toContain("<ThemeSwitcher");
    expect(read(name)).toContain("onValueChange");
  });

  test("libraries are pinned exactly", () => {
    expect(read("next")).toContain("npm install next-themes@0.4.6");
    expect(read("react-router")).toContain("npm install remix-themes@2.0.4");
    for (const name of ["vite", "tanstack-start", "astro"]) expect(read(name)).toContain("https://perceptionui.dev/r/theme-provider.json");
  });

  test("the inline scripts are exactly themeScript()'s output", () => {
    for (const name of ["vite", "astro"]) expect(read(name)).toContain(themeScript());
  });

  test("React Router's <html> class differs from the server on a first visit, so it suppresses the warning", () => {
    expect(read("react-router")).toContain('<html lang="en" className={theme ?? ""} suppressHydrationWarning>');
  });

  test("the Vite guide says which three arguments the script takes", () => {
    expect(read("vite")).toContain("themeScript(storageKey, defaultTheme, themes)");
  });

  test("React Router imports through its starter's ~ alias", () => {
    expect(read("react-router")).toContain('from "~/components/ui/theme-switcher"');
    expect(read("react-router")).not.toContain('from "@/components/');
  });

  test("TanStack Start edits the starter's shellComponent, keeping its head", () => {
    expect(read("tanstack-start")).toContain("shellComponent: RootDocument");
    expect(read("tanstack-start")).toContain("function RootDocument({ children }");
    expect(read("tanstack-start")).not.toContain("component: RootComponent");
  });

  test.each(["vite", "astro"])("%s says the @ alias comes from shadcn init", (name) => {
    expect(read(name)).toContain("`@/` alias");
  });

  test("the overview shows a card per framework", () => {
    expect(read("index")).toContain("<FrameworkCards />");
  });
});
