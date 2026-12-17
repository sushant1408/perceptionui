import { isShown } from "./defaults";
import type { AttrValue, ControlsDef, ControlValue, ControlValues } from "./types";

/**
 * An example's source with the panel's choices written in, for the Code tab. A control left at its
 * default changes nothing, so at defaults this is the source exactly.
 */
export function applyControls(source: string, def: ControlsDef, values: ControlValues): string {
  let code = source;
  // Last control first: each new prop goes in right after the tag name, so they read in panel order.
  for (const control of [...def.controls].reverse()) {
    const choice = values[control.prop];
    if (choice === undefined || choice === control.default || !control.code || !isShown(control, values)) continue;
    if (typeof control.code === "function") {
      code = control.code(code, choice);
      continue;
    }
    for (const edit of control.code) {
      const value = edit.value ? edit.value(choice) : choice;
      for (const tag of [edit.tag].flat()) code = setAttribute(code, tag, edit.prop ?? control.prop, value, { first: edit.first });
    }
  }
  return code;
}

/** Maps a choice that is also the component's own default to `null`, so the prop is left out. */
export const unless =
  (componentDefault: ControlValue) =>
  (choice: ControlValue): AttrValue =>
    choice === componentDefault ? null : choice;

/**
 * Sets `prop` on every `<tag>` in the source (or the first one), replacing it in place when it is
 * already there and otherwise adding it right after the tag name. `null` removes it.
 */
export function setAttribute(
  source: string,
  tag: string,
  prop: string,
  value: AttrValue,
  { first = false }: { first?: boolean } = {},
): string {
  let out = "";
  let from = 0;
  for (const match of source.matchAll(new RegExp(`<${tag}(?=[\\s/>])`, "g"))) {
    // A same-named tag inside the props of one already rewritten stays as it is.
    if (match.index < from) continue;
    const nameEnd = match.index + match[0].length;
    const end = tagEnd(source, nameEnd);
    out += source.slice(from, nameEnd) + withAttribute(source.slice(nameEnd, end), prop, value);
    from = end;
    if (first) break;
  }
  return out + source.slice(from);
}

/** Adds `name` to the named imports from `module`, keeping them sorted. */
export function addImport(source: string, module: string, name: string): string {
  return source.replace(new RegExp(`import \\{([^}]*)\\} from "${module}";`), (line, names: string) => {
    const list = names.split(",").map((n) => n.trim()).filter(Boolean);
    if (list.includes(name)) return line;
    return `import { ${[...list, name].sort().join(", ")} } from "${module}";`;
  });
}

function format(prop: string, value: Exclude<AttrValue, null>): string {
  if (value === true) return prop;
  if (typeof value === "string") return `${prop}="${value}"`;
  if (typeof value === "object") return `${prop}={${value.expr}}`;
  return `${prop}={${value}}`;
}

/** Applies one prop change to a tag's props: the text between its name and its closing `>`. */
function withAttribute(attrs: string, prop: string, value: AttrValue): string {
  const found = findAttribute(attrs, prop);
  if (found) {
    if (value === null) return attrs.slice(0, found.spaceStart) + attrs.slice(found.end);
    return attrs.slice(0, found.start) + format(prop, value) + attrs.slice(found.end);
  }
  if (value === null) return attrs;
  // On a tag split over lines, the new prop gets a line of its own at the props' indent.
  const space = /^\s*/.exec(attrs)![0];
  const lead = space.includes("\n") ? `\n${space.slice(space.lastIndexOf("\n") + 1)}` : " ";
  // A leading key stays first.
  const key = findAttribute(attrs, "key");
  const at = key && key.start === space.length ? key.end : 0;
  return attrs.slice(0, at) + lead + format(prop, value) + attrs.slice(at);
}

function findAttribute(attrs: string, prop: string) {
  let i = 0;
  while (i < attrs.length) {
    const spaceStart = i;
    while (i < attrs.length && /\s/.test(attrs[i])) i++;
    if (i >= attrs.length || attrs[i] === "/") return null;
    if (attrs[i] === "{") {
      i = skipBraces(attrs, i);
      continue;
    }
    const start = i;
    while (i < attrs.length && !/[\s=/{]/.test(attrs[i])) i++;
    const name = attrs.slice(start, i);
    let end = i;
    if (attrs[i] === "=") {
      i++;
      if (attrs[i] === "{") i = skipBraces(attrs, i);
      else i = attrs.indexOf(attrs[i], i + 1) + 1;
      end = i;
    }
    if (name === prop) return { spaceStart, start, end };
  }
  return null;
}

/** The index of a tag's closing `>`, skipping any inside braces, like arrows and nested JSX. */
function tagEnd(source: string, from: number): number {
  let i = from;
  while (i < source.length) {
    const ch = source[i];
    if (ch === "{") i = skipBraces(source, i);
    else if (ch === '"' || ch === "'") i = source.indexOf(ch, i + 1) + 1;
    else if (ch === ">") return i;
    else i++;
  }
  return source.length;
}

/** The index just past the brace that closes the one at `open`, skipping strings and comments. */
function skipBraces(source: string, open: number): number {
  let depth = 0;
  let i = open;
  while (i < source.length) {
    const ch = source[i];
    if (ch === "{") depth++;
    else if (ch === "}") {
      depth--;
      if (depth === 0) return i + 1;
    } else if (ch === '"' || ch === "'" || ch === "`") {
      i++;
      while (i < source.length && source[i] !== ch) i += source[i] === "\\" ? 2 : 1;
    } else if (source.startsWith("//", i)) {
      i = source.indexOf("\n", i);
      if (i === -1) return source.length;
    } else if (source.startsWith("/*", i)) {
      i = source.indexOf("*/", i) + 1;
    }
    i++;
  }
  return source.length;
}
