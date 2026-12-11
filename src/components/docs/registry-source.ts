import { readFile } from "node:fs/promises";
import { cacheLife } from "next/cache";

export type SourceFile = { path: string; code: string };

/** The exact text of every file a registry item ships, read from `registry.json`. */
export async function readItemSource(name: string): Promise<SourceFile[]> {
  const registry = JSON.parse(await readFile("registry.json", "utf8")) as {
    items: { name: string; files?: { path: string }[] }[];
  };
  const item = registry.items.find((entry) => entry.name === name);
  if (!item) throw new Error(`No registry item named "${name}".`);
  return Promise.all(
    (item.files ?? []).map(async ({ path }) => ({ path, code: await readFile(path, "utf8") })),
  );
}

/** The same, read once at build time so docs pages stay fully static. */
export async function getItemSource(name: string): Promise<SourceFile[]> {
  "use cache";
  cacheLife("max");
  return readItemSource(name);
}
