import { readFileSync } from "node:fs";
import { createGenerator } from "fumadocs-typescript";
import { AutoTypeTable } from "fumadocs-typescript/ui";
import { cacheLife } from "next/cache";

const generator = createGenerator();

type BaseUiPart = { part: string; href: string };

/**
 * A component's own props, read from its TypeScript (types, defaults and descriptions from JSDoc).
 * Props passed straight through to Base UI link to its reference instead.
 */
export function PropsTable({ path, name, baseUi }: { path: string; name: string; baseUi?: BaseUiPart }) {
  // The file's contents are part of the cache key, so editing the component refreshes the table.
  const version = checksum(readFileSync(path, "utf8"));
  return <GeneratedPropsTable path={path} name={name} baseUi={baseUi} version={version} />;
}

/** A cheap, deterministic fingerprint of a file's text (FNV-1a). */
function checksum(text: string) {
  let hash = 0x811c9dc5;
  for (let i = 0; i < text.length; i++) hash = Math.imul(hash ^ text.charCodeAt(i), 0x01000193);
  return (hash >>> 0).toString(36);
}

/** Generated once per version of the file, at build time. */
async function GeneratedPropsTable({
  path,
  name,
  baseUi,
}: {
  path: string;
  name: string;
  baseUi?: BaseUiPart;
  version: string;
}) {
  "use cache";
  cacheLife("max");
  return (
    <>
      <AutoTypeTable generator={generator} path={path} name={name} />
      {baseUi && (
        <p className="text-sm text-fd-muted-foreground">
          Also accepts every prop of Base UI&apos;s{" "}
          <a href={baseUi.href} target="_blank" rel="noreferrer">
            <code>{baseUi.part}</code>
          </a>
          .
        </p>
      )}
    </>
  );
}
