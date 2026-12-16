import { readFileSync } from "node:fs";
import { transform } from "lightningcss";
import { compile } from "tailwindcss";
import { beforeAll, describe, expect, test } from "vitest";

const source = readFileSync("packages/perceptionui/tailwind.css", "utf8");

type Rule = { selector: string; reduced: boolean; body: string };

/** Splits flattened CSS into rules, noting which sit inside the reduced-motion query. */
function rules(css: string): Rule[] {
  const out: Rule[] = [];
  const walk = (text: string, reduced: boolean) => {
    let at = 0;
    while (at < text.length) {
      const open = text.indexOf("{", at);
      if (open < 0) break;
      const prelude = text.slice(at, open).replace(/\/\*[\s\S]*?\*\//g, "").trim();
      let depth = 1;
      let close = open + 1;
      while (depth > 0 && close < text.length) {
        if (text[close] === "{") depth++;
        if (text[close] === "}") depth--;
        close++;
      }
      const inner = text.slice(open + 1, close - 1);
      if (prelude.startsWith("@media")) walk(inner, reduced || prelude.includes("prefers-reduced-motion"));
      else if (!prelude.startsWith("@")) {
        for (const selector of prelude.split(",")) out.push({ selector: selector.trim(), reduced, body: inner });
      }
      at = close;
    }
  };
  walk(css, false);
  return out;
}

const squash = (text: string) => text.replace(/\s+/g, "");
const isState = (selector: string) => /\[data-(starting|ending)-style\]|\[data-morph/.test(selector);

let css = "";
let all: Rule[] = [];

beforeAll(async () => {
  const compiled = await compile(`${source}\n@tailwind utilities;`);
  const built = compiled.build(["morph", "morph-surface", "morph-content"]);
  css = transform({ filename: "tailwind.css", code: Buffer.from(built), targets: { chrome: 111 << 16 } }).code.toString();
  all = rules(css);
});

/** Declarations (squashed) of every non-reduced rule whose selector matches all the given fragments. */
const find = (fragments: string[], reduced = false) =>
  all.filter((rule) => rule.reduced === reduced && fragments.every((f) => rule.selector.includes(f))).map((rule) => squash(rule.body));

// lightningcss writes 380ms as .38s, the same duration.
const enter = "var(--morph-duration-enter,.38s)";
const exit = "var(--morph-duration-exit,.38s)";
const ease = "var(--morph-ease,cubic-bezier(.32,.72,0,1))";

describe("morph", () => {
  test("morph transitions translate, transform, scale and opacity with the tuned timing", () => {
    const rest = all
      .filter((rule) => !rule.reduced && rule.selector === ".morph")
      .map((rule) => squash(rule.body))
      .find((body) => body.includes("transition"));
    expect(rest).toBeDefined();
    expect(rest).toMatch(/translate/);
    expect(rest).toMatch(/transform/);
    expect(rest).toMatch(/scale/);
    expect(rest).toMatch(/opacity/);
    expect(rest).toContain(enter);
    expect(rest).toContain(ease);
    expect(find([".morph[data-ending-style]"]).join("")).toContain(exit);
  });

  test("from a trigger, the popup starts at the trigger's centre, on top of its own translate", () => {
    const expected = squash("transform: translate(var(--morph-x), var(--morph-y))");
    for (const state of ["[data-starting-style]", "[data-ending-style]"]) {
      const body = find([".morph", '[data-morph="trigger"]', state]).join("");
      expect(body).toContain(expected);
      expect(body).not.toMatch(/(^|;)translate:/);
    }
  });

  test("without a trigger, the popup scales and fades from the centre", () => {
    for (const state of ["[data-starting-style]", "[data-ending-style]"]) {
      const body = find([".morph", '[data-morph="none"]', state]).join("");
      expect(body).toContain("opacity:0");
      expect(body).toContain("scale:.96");
    }
  });
});

describe("morph-surface", () => {
  test("the surface clips from the trigger's shape to its own", () => {
    expect(find([".morph-surface"]).join("")).toContain("clip-path:inset(0roundvar(--morph-surface-radius,16px))");
    const clipped = squash(
      "clip-path: inset(calc(50% - var(--morph-h) / 2) calc(50% - var(--morph-w) / 2) round var(--morph-radius))",
    );
    for (const state of ["[data-starting-style]", "[data-ending-style]"]) {
      expect(find(['[data-morph="trigger"]', state, ".morph-surface"]).join("")).toContain(clipped);
      const before = find(['[data-morph="trigger"]', state, ".morph-surface:before"]).join("");
      expect(before).toContain("opacity:1");
    }
    expect(find([".morph-surface:before"]).join("")).toContain("background:var(--morph-from,transparent)");
    expect(find(["[data-ending-style]", ".morph-surface:before"]).join("")).toContain(`calc(${exit}*.5)`);
  });
});

describe("morph-content", () => {
  test("content arrives late and leaves first", () => {
    const rest = find([".morph-content"]).find((body) => body.includes("transition"));
    expect(rest).toContain(`calc(${enter}*.55)`);
    expect(rest).toContain(`calc(${enter}*.4)`);
    for (const state of ["[data-starting-style]", "[data-ending-style]"]) {
      expect(find(['[data-morph="trigger"]', state, ".morph-content"]).join("")).toContain("opacity:0");
    }
    const leaving = find(["[data-ending-style]", ".morph-content"]).join("");
    expect(leaving).toMatch(/transition-delay:0s/);
    expect(leaving).toContain(`calc(${exit}*.4)`);
    expect(find(['[data-morph="none"]', ".morph-content"]).join("")).toMatch(/transition:none/);
  });
});

describe("reduced motion", () => {
  test("reduced motion is a 150ms fade with nothing moving", () => {
    const popup = find([".morph", "[data-morph]"], true).join("");
    expect(popup).toMatch(/transition-property:opacity/);
    expect(popup).toMatch(/transition-duration:\.15s|transition-duration:150ms/);
    expect(popup).toContain("transform:initial");
    expect(popup).toContain("scale:1");
    expect(popup).not.toMatch(/(^|;)translate:/);
    const surface = find(["[data-morph]", ".morph-surface"], true).join("");
    expect(surface).toContain("clip-path:inset(0roundvar(--morph-surface-radius,16px))");
    expect(surface).toMatch(/transition:none/);
    expect(find([".morph-surface:before"], true).join("")).toMatch(/display:none/);
    const content = find(["[data-morph]", ".morph-content"], true).join("");
    expect(content).toContain("opacity:1");
    expect(content).toMatch(/transition:none/);
  });

  test("reduced motion outranks every Morph state", () => {
    const strength = (selector: string) => (selector.match(/\[/g) ?? []).length + (selector.match(/\./g) ?? []).length;
    const target = (selector: string) => selector.match(/\.morph(-surface|-content)?(:before)?/)?.[0];
    const states = all.filter((rule) => !rule.reduced && /\[data-(starting|ending)-style\]/.test(rule.selector));
    expect(states.length).toBeGreaterThan(0);
    for (const state of states) {
      const counterpart = all.find(
        (rule) =>
          rule.reduced && target(rule.selector) === target(state.selector) && strength(rule.selector) >= strength(state.selector),
      );
      expect(counterpart, state.selector).toBeDefined();
    }
  });
});

test("the utilities set no layout at rest", () => {
  const layout = /(^|;)(position|top|left|right|bottom|inset|width|height|padding|margin|translate):/;
  const rest = all.filter((rule) => !rule.reduced && !isState(rule.selector) && !rule.selector.includes(":before"));
  expect(rest.length).toBeGreaterThan(0);
  for (const rule of rest) expect(squash(rule.body), rule.selector).not.toMatch(layout);
});

// Tailwind registers --tw-translate-* with a unitless 0, which breaks any calc() that adds a length to it.
test("only its own variables, and Tailwind's spacing", () => {
  const names = [...source.matchAll(/var\((--[\w-]+)/g)].map((match) => match[1]);
  expect(names.length).toBeGreaterThan(0);
  for (const name of names) expect(name).toMatch(/^--(morph-|scroll-fade-|skeleton-|marquee-|spacing$)/);
});

describe("spinner animations and scroll-fade", () => {
  const spinners: Record<string, string> = {
    "spinner-turn": "1400ms linear infinite",
    "spinner-arc": "1400ms ease-in-out infinite",
    "spinner-fade": "800ms linear infinite",
    "spinner-dot": "900ms ease-in-out infinite",
    "spinner-dot-fade": "1800ms ease-in-out infinite",
    "spinner-bar": "900ms ease-in-out infinite",
    "spinner-pulse": "1200ms cubic-bezier(0.23, 1, 0.32, 1) infinite",
    "spinner-cell": "1100ms ease-in-out infinite",
  };
  const skeletons: Record<string, string> = {
    "skeleton-breathe": "skeleton-breathe 2000ms cubic-bezier(0.4, 0, 0.6, 1) infinite",
    // The stagger lives in the shorthand: a separate animation-delay utility would be reset by it.
    "skeleton-wave": "skeleton-breathe 1800ms cubic-bezier(0.4, 0, 0.6, 1) calc(var(--skeleton-index, 0) * 40ms - 60s) infinite",
    "skeleton-shimmer": "skeleton-shimmer 1800ms cubic-bezier(0.4, 0, 0.6, 1) infinite",
  };
  const fades = [
    "scroll-fade", "scroll-fade-y", "scroll-fade-x",
    "scroll-fade-t", "scroll-fade-b", "scroll-fade-l", "scroll-fade-r", "scroll-fade-s", "scroll-fade-e",
  ];
  let out = "";

  beforeAll(async () => {
    const compiled = await compile(`${source}\n@tailwind utilities;`);
    out = compiled.build([
      ...Object.keys(spinners).map((name) => `animate-${name}`),
      "animate-marquee-x", "animate-marquee-y",
      ...fades,
      "scroll-fade-6", "scroll-fade-[40px]", "scroll-fade-t-4", "scroll-fade-e-[2rem]", "scroll-fade-none",
      ...Object.keys(skeletons).map((name) => `animate-${name}`),
    ]);
  });

  /** The body of the first rule whose selector is exactly this, wherever it sits. */
  const body = (selector: string) => {
    const at = out.indexOf(`${selector} {`);
    if (at < 0) return "";
    return out.slice(at, out.indexOf("}", at));
  };

  test("each spinner animation ships its keyframes and timing", () => {
    for (const [name, timing] of Object.entries(spinners)) {
      expect(out, name).toContain(`--animate-${name}: ${name} ${timing};`);
      expect(out, name).toContain(`.animate-${name} {`);
      expect(out, name).toContain(`@keyframes ${name} {`);
    }
  });

  test("each skeleton animation ships its keyframes and timing", () => {
    for (const [name, value] of Object.entries(skeletons)) {
      // Wave is declared inline, so its value is written into the utility instead of onto :root.
      if (name === "skeleton-wave") expect(body(`.animate-${name}`), name).toContain(`animation: ${value};`);
      else expect(out, name).toContain(`--animate-${name}: ${value};`);
      expect(out, name).toContain(`.animate-${name} {`);
    }
    // The index must resolve on each bone, not on :root where theme variables live, so the utility
    // carries the value itself instead of reading it through var(--animate-skeleton-wave).
    expect(body(".animate-skeleton-wave")).toContain("calc(var(--skeleton-index, 0) * 40ms - 60s)");
    expect(body(".animate-skeleton-wave")).not.toContain("var(--animate-skeleton-wave)");
    expect(out).toContain("@keyframes skeleton-breathe {");
    const shimmer = out.slice(out.indexOf("@keyframes skeleton-shimmer {"));
    expect(out).toContain("@keyframes skeleton-shimmer {");
    expect(shimmer.slice(0, 200)).toContain("-420px 0");
    expect(shimmer.slice(0, 200)).toContain("100vw 0");
  });

  test("each marquee animation is written into its utility", () => {
    // Inline, so --marquee-duration and --marquee-gap resolve on each copy rather than on :root.
    for (const axis of ["x", "y"]) {
      const rule = body(`.animate-marquee-${axis}`);
      expect(rule, axis).toContain(`marquee-${axis} var(--marquee-duration, 20s) linear infinite`);
      expect(rule, axis).not.toContain(`var(--animate-marquee-${axis})`);
    }
    const x = out.slice(out.indexOf("@keyframes marquee-x {"));
    const y = out.slice(out.indexOf("@keyframes marquee-y {"));
    expect(out).toContain("@keyframes marquee-x {");
    expect(out).toContain("@keyframes marquee-y {");
    expect(x.slice(0, 200)).toContain("translate: calc(-100% - var(--marquee-gap, 0px)) 0");
    expect(y.slice(0, 200)).toContain("translate: 0 calc(-100% - var(--marquee-gap, 0px))");
  });

  /** The text of every @supports (animation-timeline: scroll()) block, and the CSS outside them. */
  const split = () => {
    const opener = "@supports (animation-timeline: scroll()) {";
    const inside: string[] = [];
    let outside = "";
    let at = 0;
    for (let start = out.indexOf(opener); start >= 0; start = out.indexOf(opener, at)) {
      outside += out.slice(at, start);
      let depth = 1;
      let close = start + opener.length;
      while (depth > 0) {
        if (out[close] === "{") depth++;
        if (out[close] === "}") depth--;
        close++;
      }
      inside.push(out.slice(start, close));
      at = close;
    }
    return { inside: inside.join("\n"), outside: outside + out.slice(at) };
  };

  test("the fade only exists where the browser can tie it to scrolling", () => {
    // Outside @supports nothing may set a mask, so Firefox shows the content as it is.
    const { inside, outside } = split();
    expect(outside).not.toMatch(/mask-image/);
    for (const name of fades) {
      const rule = inside.slice(inside.indexOf(`.${name} {`));
      expect(inside, name).toContain(`.${name} {`);
      expect(rule.slice(0, rule.indexOf("}")), name).toMatch(/mask-image: var\(--scroll-fade-mask,/);
    }
  });

  test("at rest and without overflow the mask is fully opaque", () => {
    for (const edge of ["--scroll-fade-start", "--scroll-fade-end"]) {
      expect(out).toMatch(new RegExp(`@property ${edge} \\{[^}]*initial-value: 0px`));
    }
    expect(out).toContain("animation-timeline: scroll(self y), scroll(self y);");
    expect(out).toMatch(/scroll-fade-start linear both, scroll-fade-end linear both/);
  });

  test("sizes come from the spacing scale or an arbitrary value", () => {
    expect(body(".scroll-fade-6")).toContain("--scroll-fade-size: calc(var(--spacing) * 6);");
    expect(body(".scroll-fade-\\[40px\\]")).toContain("--scroll-fade-size: 40px;");
    expect(body(".scroll-fade-t-4")).toContain("--scroll-fade-t-size: calc(var(--spacing) * 4);");
    expect(body(".scroll-fade-e-\\[2rem\\]")).toContain("--scroll-fade-e-size: 2rem;");
    expect(body(".scroll-fade-none")).toContain("--scroll-fade-mask: none;");
    expect(out).toContain("var(--scroll-fade-size, 3rem)");
  });

  test("inline fades follow the reading direction", () => {
    expect(out).toContain("animation-timeline: scroll(self inline), scroll(self inline);");
    expect(out).toMatch(/\.scroll-fade-x:where\(:dir\(rtl\), \[dir="rtl"\], \[dir="rtl"\] \*\) \{\s*--scroll-fade-direction: to left;/);
  });
});

describe("scroll-fade review fixes", () => {
  let out = "";
  beforeAll(async () => {
    const compiled = await compile(`${source}\n@tailwind utilities;`);
    out = compiled.build(["scroll-fade-x", "scroll-fade-s", "scroll-fade-e", "scroll-fade-[20%]", "scroll-fade-t-[10%]"]);
  });

  test("right-to-left still matches a dir attribute after a build rewrites :dir()", () => {
    // Next's CSS step targets browsers without :dir() and rewrites it to a list of :lang() values,
    // so a dir="rtl" box on an English page would fade on the wrong side without the [dir] forms.
    const { code } = transform({
      filename: "built.css",
      code: Buffer.from(out),
      targets: { chrome: 111 << 16 },
    });
    const css = code.toString();
    for (const name of ["scroll-fade-x", "scroll-fade-s", "scroll-fade-e"]) {
      // Whole selectors (they hold commas inside :is() and :where()) of rules that flip the direction.
      const flippedTo = name === "scroll-fade-e" ? "to right" : "to left";
      const flipped = [...css.matchAll(/([^{}]*)\{([^{}]*)\}/g)]
        .filter(([, selector, body]) => selector.includes(`.${name}`) && body.includes(`--scroll-fade-direction: ${flippedTo}`))
        .map(([, selector]) => selector);
      expect(flipped.length, name).toBeGreaterThan(0);
      for (const selector of flipped) expect(selector, name).toMatch(/\[dir=("?)rtl\1\]/);
    }
  });

  test("a percentage is not a fade size, since the edges are lengths", () => {
    expect(out).not.toContain("scroll-fade-\\[20\\%\\]");
    expect(out).not.toContain("scroll-fade-t-\\[10\\%\\]");
  });
});
