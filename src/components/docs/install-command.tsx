"use client";

import { CodeBlock, Pre } from "fumadocs-ui/components/codeblock";
import { useSyncExternalStore } from "react";
import { DocsSelect } from "./docs-select";

const managers = ["npm", "pnpm", "yarn", "bun"] as const;
type Manager = (typeof managers)[number];

const STORAGE_KEY = "pm";
const listeners = new Set<() => void>();

function readManager(): Manager {
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    return managers.find((manager) => manager === stored) ?? "npm";
  } catch {
    return "npm";
  }
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  // Another tab changing the choice updates this one too.
  window.addEventListener("storage", listener);
  return () => {
    listeners.delete(listener);
    window.removeEventListener("storage", listener);
  };
}

/** Picks the package manager for every install command, on this page and the next. */
export function setPackageManager(manager: Manager) {
  try {
    localStorage.setItem(STORAGE_KEY, manager);
  } catch {
    // Storage can be blocked; the choice then lasts for this page only.
  }
  for (const listener of listeners) listener();
}

/** Rewrites a command written for npm (`npx ...` or `npm install ...`) for another package manager. */
export function toManager(command: string, manager: Manager): string {
  if (manager === "npm") return command;
  const runner = { pnpm: "pnpm dlx", yarn: "yarn dlx", bun: "bunx --bun" }[manager];
  return command.replace(/^npx /, `${runner} `).replace(/^npm install /, `${manager} add `);
}

/**
 * An install command with the package manager picked from a select. Every block on the page shares
 * the choice; the server renders npm, and the stored choice applies after hydration.
 */
export function InstallCommand({ command }: { command: string }) {
  const manager = useSyncExternalStore(subscribe, readManager, () => "npm" as const);

  return (
    <CodeBlock
      title={
        <DocsSelect
          label="Package manager"
          value={manager}
          options={managers}
          onValueChange={(next) => setPackageManager(next as Manager)}
          className="h-7 w-24 pointer-coarse:h-11"
        />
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
