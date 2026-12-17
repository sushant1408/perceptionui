// Copies each text component's CSS file into its registry item's `css`, the object form the
// shadcn CLI writes into a project's globals.css. Runs before `shadcn build`.
import { readFileSync, writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import postcss from "postcss";

/** The components whose animations ship as their own CSS, from src/registry/perception/css. */
export const cssComponents = ["text-reveal", "text-loop", "scroll-text"];

const clean = (text) => text.replace(/\s+/g, " ").trim();

function toObject(container) {
  const out = {};
  container.each((node) => {
    if (node.type === "decl") out[node.prop] = clean(node.value);
    else if (node.type === "rule") out[clean(node.selector)] = toObject(node);
    else if (node.type === "atrule") out[clean(`@${node.name} ${node.params}`)] = node.nodes ? toObject(node) : {};
  });
  return out;
}

/** A CSS file as the shadcn registry's `css` object: at-rules and selectors as keys, comments dropped. */
export function toRegistryCss(css) {
  return toObject(postcss.parse(css));
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const registry = JSON.parse(readFileSync("registry.json", "utf8"));
  for (const name of cssComponents) {
    const item = registry.items.find((i) => i.name === name);
    item.css = toRegistryCss(readFileSync(`src/registry/perception/css/${name}.css`, "utf8"));
  }
  writeFileSync("registry.json", `${JSON.stringify(registry, null, 2)}\n`);
}
