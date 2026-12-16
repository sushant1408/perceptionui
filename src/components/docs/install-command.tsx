"use client";

import { CodeBlock, Pre } from "fumadocs-ui/components/codeblock";
import { PackageManagerIcon, toManager, usePackageManager } from "./package-manager";

/**
 * An install command, written for the package manager picked in the page header. Every block on
 * every page shares the choice; the server renders npm, and the stored choice applies after hydration.
 */
export function InstallCommand({ command }: { command: string }) {
  const manager = usePackageManager();

  return (
    <CodeBlock
      title={
        <span data-manager={manager} className="inline-flex items-center gap-1.5">
          <PackageManagerIcon manager={manager} />
          {manager}
        </span>
      }
    >
      {/* The same <code> and .line structure as highlighted blocks, so Fumadocs pads it the same way. */}
      <Pre>
        <code>
          <span className="line">{toManager(command, manager)}</span>
        </code>
      </Pre>
    </CodeBlock>
  );
}
