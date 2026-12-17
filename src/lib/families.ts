import type { CatalogEntry } from "./catalog";

export type Family = { name: string; line: string; slugs: string[] };

/** Every component, by family. A test checks this covers the docs exactly, so a new component can't go missing. */
export const families: Family[] = [
  {
    name: "Inputs",
    line: "Every way to take an answer, from one keystroke to a whole color.",
    slugs: ["autocomplete", "calendar", "checkbox", "color-picker", "combobox", "date-picker", "editable", "field", "input", "input-group", "input-otp", "label", "number-field", "password-input", "radio-group", "rating", "select", "slider", "switch", "textarea", "theme-switcher", "toggle", "toggle-group"],
  },
  { name: "Actions", line: "Buttons that feel pressed, groups that hold together.", slugs: ["button", "button-group", "copy-button", "kbd"] },
  {
    name: "Overlays",
    line: "Layers that grow out of what opened them, and get out of the way.",
    slugs: ["alert-dialog", "context-menu", "dialog", "drawer", "dropdown-menu", "hover-card", "popover", "sheet", "tooltip"],
  },
  { name: "Navigation", line: "Ways through, at every scale.", slugs: ["breadcrumb", "command", "menubar", "navigation-menu", "pagination", "sidebar", "tabs", "tree-view"] },
  { name: "Feedback", line: "Status that is clear at a glance and calm while it waits.", slugs: ["alert", "badge", "empty", "progress", "skeleton", "spinner", "toast"] },
  {
    name: "Display",
    line: "Structure and media, with nothing jumping as it loads.",
    slugs: ["accordion", "aspect-ratio", "avatar", "card", "carousel", "code-block", "collapsible", "highlight", "image", "item", "marquee", "resizable", "scroll-area", "separator", "table"],
  },
  { name: "Text", line: "Words that arrive, loop, swap and count.", slugs: ["number-ticker", "pointer-text", "scroll-text", "text-loop", "text-reveal", "word-swap"] },
];

const slugOf = (entry: CatalogEntry) => entry.url.split("/").pop() ?? "";

/** The entries grouped by family, in family order. Families with none of the entries are left out. */
export function groupEntries(entries: CatalogEntry[]) {
  const bySlug = new Map(entries.map((entry) => [slugOf(entry), entry]));
  return families
    .map((family) => ({
      ...family,
      entries: family.slugs.map((slug) => bySlug.get(slug)).filter((entry): entry is CatalogEntry => Boolean(entry)),
    }))
    .filter((family) => family.entries.length > 0);
}
