import { readdirSync, readFileSync, statSync } from "node:fs";
import { join } from "node:path";
import { expect, test } from "vitest";

/**
 * Brand marks (ours, and GitHub's, since Lucide has no brand icons), the Spinner's animated looks and the
 * circular Progress ring are drawn by hand (Lucide has no animated loaders or data rings), as is the home
 * page's easing curve chart; everything else that's an icon comes from Lucide.
 */
const BRAND_MARKS = [
  "src/components/brand/logo.tsx",
  "src/components/brand/logo-animated.tsx",
  "src/registry/perception/ui/spinner.tsx",
  "src/registry/perception/ui/progress.tsx",
  // The home page's easing curve: a chart, not an icon.
  "src/components/home/motion-lab.tsx",
];

function uiFiles(dir: string): string[] {
  return readdirSync(dir).flatMap((name) => {
    const path = join(dir, name);
    if (statSync(path).isDirectory()) return uiFiles(path);
    return path.endsWith(".tsx") && !path.includes(".test.") ? [path] : [];
  });
}

test("icons come from Lucide, not inline SVG", () => {
  const drawn = uiFiles("src").filter((file) => !BRAND_MARKS.includes(file) && /<svg\b/.test(readFileSync(file, "utf8")));
  expect(drawn).toEqual([]);
});

test("no text characters stand in for icons", () => {
  // Arrows, check marks, crosses and geometric shapes, anywhere in JSX text.
  const glyph = />[^<{]*[\u2190-\u21FF\u2713-\u2718\u00D7\u25A0-\u25FF][^<]*</;
  const offenders = uiFiles("src").filter((file) => glyph.test(readFileSync(file, "utf8")));
  expect(offenders).toEqual([]);
});

test("the Dialog's install pulls in Lucide for its close icon", () => {
  const registry = JSON.parse(readFileSync("registry.json", "utf8")) as {
    items: { name: string; dependencies?: string[] }[];
  };
  expect(registry.items.find((item) => item.name === "dialog")?.dependencies).toContain("lucide-react");
});

test("brand logos come from svgl, pinned, not drawn by hand", () => {
  const pkg = JSON.parse(readFileSync("package.json", "utf8"));
  expect(pkg.dependencies["@ridemountainpig/svgl-react"]).toBe("1.0.20");
  for (const file of ["src/components/docs/package-manager.tsx", "src/components/site/github-stars.tsx", "src/components/docs/framework-cards.tsx"]) {
    const source = readFileSync(file, "utf8");
    expect(source, file).not.toMatch(/<svg\b|<path\b/);
    expect(source, file).toContain("@/components/brand-logo");
  }
});
