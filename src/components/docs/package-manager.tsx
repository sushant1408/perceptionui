"use client";

import { ChevronDown } from "lucide-react";
import { useSyncExternalStore } from "react";
import { BrandLogo } from "@/components/brand-logo";
import { Button } from "@/registry/perception/ui/button";
import { ButtonGroup } from "@/registry/perception/ui/button-group";
import { CopyButton } from "@/registry/perception/ui/copy-button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuTrigger,
} from "@/registry/perception/ui/dropdown-menu";

export const managers = ["npm", "pnpm", "yarn", "bun"] as const;
export type Manager = (typeof managers)[number];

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

/** The chosen package manager, shared by every control on the page. The server renders npm. */
export function usePackageManager(): Manager {
  return useSyncExternalStore(subscribe, readManager, () => "npm" as const);
}

/** Rewrites a command written for npm (`npx ...` or `npm install ...`) for another package manager. */
export function toManager(command: string, manager: Manager): string {
  if (manager === "npm") return command;
  const runner = { pnpm: "pnpm dlx", yarn: "yarn dlx", bun: "bunx --bun" }[manager];
  return command.replace(/^npx /, `${runner} `).replace(/^npm install /, `${manager} add `);
}

/** A package manager's own logo, in its colors. */
export function PackageManagerIcon({ manager, className = "size-3.5" }: { manager: Manager; className?: string }) {
  return <BrandLogo name={manager} className={className} />;
}

/**
 * The page's install command in the header: Copy copies it, written for the chosen package manager,
 * and the chevron picks the manager for every install command on every page.
 */
export function InstallCopyButton({ command }: { command: string }) {
  const manager = usePackageManager();
  return (
    <ButtonGroup aria-label="Install command" className="shrink-0">
      <CopyButton
        value={() => toManager(command, manager)}
        variant="outline"
        iconPosition="end"
        aria-label={`Copy install command for ${manager}`}
      >
        <PackageManagerIcon manager={manager} />
        <span aria-hidden>Copy</span>
      </CopyButton>
      <DropdownMenu>
        <DropdownMenuTrigger render={<Button variant="outline" size="icon" aria-label="Package manager" />}>
          <ChevronDown aria-hidden strokeWidth={1.75} />
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end" className="min-w-36">
          <DropdownMenuRadioGroup value={manager} onValueChange={(next) => setPackageManager(next as Manager)}>
            {managers.map((option) => (
              <DropdownMenuRadioItem key={option} value={option} closeOnClick>
                <PackageManagerIcon manager={option} className="size-4" />
                {option}
              </DropdownMenuRadioItem>
            ))}
          </DropdownMenuRadioGroup>
        </DropdownMenuContent>
      </DropdownMenu>
    </ButtonGroup>
  );
}
