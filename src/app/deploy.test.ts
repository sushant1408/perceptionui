import { readFileSync } from "node:fs";
import { expect, test } from "vitest";

test("Vercel installs into a clean node_modules", () => {
  // Vercel restores node_modules from the last deployment. pnpm remembers packages it skipped
  // there (tslib was optional on main), and an install on top keeps skipping them even once
  // they're required, so shadcn build fails with "Cannot find module 'tslib'".
  const config = JSON.parse(readFileSync("vercel.json", "utf8"));
  expect(config.installCommand).toBe("rm -rf node_modules && pnpm install --frozen-lockfile");
});
