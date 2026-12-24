// Screenshots each component's demo for its share image, into src/components/og/shots.
//
//   pnpm og:shots                 every component
//   pnpm og:shots dialog toast    only these
//   pnpm og:shots --light         the home page wall's light versions, into src/components/og/shots-light
//
// Needs the dev server running (pnpm dev), or BASE_URL pointing at a build. Drives your installed
// Chrome through playwright-core, so nothing is downloaded. Commit the PNGs it writes.
import { mkdirSync, readdirSync, readFileSync } from "node:fs";
import { chromium } from "playwright-core";

const BASE_URL = process.env.BASE_URL ?? "http://localhost:3000";
const theme = process.argv.includes("--light") ? "light" : "dark";
const OUT = theme === "light" ? "src/components/og/shots-light" : "src/components/og/shots";

// What to do before the screenshot, so an overlay shows open instead of its trigger. `popupOnly`
// crops to what opened, leaving out a trigger the overlay covers or sits far from; `viewport`
// widens the stage for page-sized components.
const SETUP = {
  "alert-dialog": { action: "click", popupOnly: true },
  combobox: { action: "click" },
  "context-menu": { action: "right-click" },
  "date-picker": { action: "click" },
  dialog: { action: "click", popupOnly: true },
  drawer: { action: "click", popupOnly: true },
  "dropdown-menu": { action: "click" },
  "hover-card": { action: "hover" },
  menubar: { action: "click" },
  "navigation-menu": { action: "hover" },
  popover: { action: "click" },
  select: { action: "click" },
  sheet: { action: "click", popupOnly: true },
  sidebar: { viewport: { width: 1040, height: 640 } },
  toast: { action: "click", popupOnly: true },
  tooltip: { action: "hover" },
};
const STAGE = { width: 720, height: 630 };

// Text components are captured mid-motion, at this many milliseconds after the demo loads (450 if
// not listed), with motion on: at rest they'd all show the same sentence.
const TEXT_SHOT_AT = {
  "lines-text": 200,
  "shear-text": 500,
  "depth-text": 600,
  "streak-text": 450,
  "stack-text": 150,
  "focus-text": 600,
  "embolden-text": 700,
  "grow-text": 600,
  "diagonal-text": 500,
  "afterglow-text": 700,
  "ink-text": 800,
  "iris-text": 380,
  "blinds-text": 550,
  "block-text": 750,
  "read-along-text": 1500,
  "dust-text": 900,
  "mosaic-text": 240,
  "halftone-text": 900,
  "grain-text": 750,
  "liquid-text": 500,
  "mask-text": 260,
  "converge-text": 160,
  "wipe-text": 600,
  "halves-text": 130,
  "typewriter-text": 1000,
  "scramble-text": 650,
  "mark-text": 650,
  "count-up": 250,
  "shine-text": 950,
  "glitch-text": 90,
  "slot-swap": 2290,
  "cube-swap": 2290,
  "blur-swap": 2300,
  odometer: 350,
  "weight-text": 500,
  "repel-text": 500,
  "aurora-text": 1600,
  "drift-text": 1200,
  // Swaps: one interval, then half a swap.
  // Morph's melt eases in, so the visual midpoint is past half its duration.
  "morph-swap": 3000,
  "cascade-swap": 2700,
  "flap-swap": 2580,
  "anagram-swap": 2850,
  "lens-text": 400,
  "roll-text": 260,
  "flashlight-text": 600,
  "tilt-text": 700,
  "cast-text": 700,
  "underline-text": 300,
  "assemble-text": 250,
};
// Scroll text sits this many pixels lower on the stage, so its trigger finds it partway through its range.
const TEXT_LOWER = { "assemble-text": 190 };
// What a text demo needs before it moves: a pointer over its text, or a press of its button.
const TEXT_SETUP = {
  "weight-text": "hover",
  "repel-text": "hover",
  "lens-text": "hover",
  "roll-text": "hover",
  "flashlight-text": "hover",
  "tilt-text": "hover",
  "cast-text": "hover",
  "underline-text": "hover",
  odometer: "press",
};
const textSlugs = [...readFileSync("src/lib/families.ts", "utf8").match(/export const textGroups[\s\S]*?\n\];/)[0].matchAll(/"([a-z]+(?:-[a-z]+)*)"/g)]
  .map((match) => match[1]);

// Hidden for the capture: the dev badge, dimmed backdrops and the page background, so only the
// component lands on the card.
const CAPTURE_CSS = `
  nextjs-portal { display: none !important; }
  ::selection { background: transparent; }
  [data-slot$="backdrop"], [data-slot$="overlay"] { display: none !important; }
  html, body, [data-capture], [data-slot="drawer-indent"], [data-slot="drawer-indent-background"] {
    background: transparent !important;
  }
`;

const pages = readdirSync("content/docs/components")
  .filter((file) => file.endsWith(".mdx"))
  .map((file) => file.replace(/\.mdx$/, ""));
const wanted = process.argv.slice(2).filter((arg) => arg !== "--light");
const unknown = wanted.filter((name) => !pages.includes(name));
if (unknown.length) {
  console.error(`No component page for: ${unknown.join(", ")}`);
  process.exit(1);
}
// Share images are always dark; only the home page's wall needs a light version of its screenshots.
const onTheWall = [...readFileSync("src/components/home/wall-shots.ts", "utf8").matchAll(/shots-light\/([\w-]+)\.png/g)].map((match) => match[1]);
const names = wanted.length ? wanted : theme === "light" ? onTheWall : pages;

mkdirSync(OUT, { recursive: true });
const browser = await chromium.launch({ channel: "chrome" });
const context = await browser.newContext({
  viewport: STAGE,
  deviceScaleFactor: 2,
  colorScheme: theme,
  reducedMotion: "reduce",
});
await context.addInitScript((choice) => localStorage.setItem("theme", choice), theme);
const page = await context.newPage();
const moving = await browser.newContext({ viewport: STAGE, deviceScaleFactor: 2, colorScheme: theme, reducedMotion: "reduce" });
await moving.addInitScript((choice) => localStorage.setItem("theme", choice), theme);
const textPage = await moving.newPage();

/**
 * Loads a text demo still, then turns motion on, which starts each effect from its first frame, and
 * returns once it's mid-motion. Waiting for the page to load first would outlast the animations.
 */
async function textStage(name) {
  // A count only plays once, as it comes into view, so it loads moving and waits for the count.
  await textPage.emulateMedia({ reducedMotion: name === "count-up" ? "no-preference" : "reduce" });
  const response = await textPage.goto(`${BASE_URL}/og/stage/${name}-demo`, { waitUntil: "networkidle" });
  if (!response?.ok()) throw new Error(`stage returned ${response?.status()}`);
  if (TEXT_LOWER[name]) await textPage.evaluate((y) => (document.querySelector("[data-capture] > div").style.translate = `0 ${y}px`), TEXT_LOWER[name]);
  if (name === "count-up") await textPage.waitForFunction(() => document.querySelector("[data-number-value]")?.textContent !== "0");
  else await textPage.emulateMedia({ reducedMotion: "no-preference" });
  const setup = TEXT_SETUP[name];
  // The pointer or press starts the motion, and the wait counts from there.
  if (setup === "hover") {
    await textPage.waitForTimeout(300);
    const box = await textPage.locator("[data-capture] [data-slot=text-copy]").first().boundingBox();
    await textPage.mouse.move(box.x + box.width * 0.3, box.y + box.height / 2, { steps: 6 });
  }
  if (setup === "press") {
    await textPage.locator("[data-capture] button").first().click();
    await textPage.mouse.move(0, 0);
  }
  await textPage.waitForTimeout(TEXT_SHOT_AT[name] ?? 450);
  return textPage;
}

let failed = 0;
for (const name of names) {
  try {
    if (textSlugs.includes(name)) {
      const stage = await textStage(name);
      await stage.addStyleTag({ content: CAPTURE_CSS });
      const clip = await stage.evaluate(() => {
        const r = document.querySelector("[data-capture] > div > *").getBoundingClientRect();
        const pad = 40;
        const x = Math.max(0, r.left - pad);
        const y = Math.max(0, r.top - pad);
        return { x, y, width: Math.min(innerWidth, r.right + pad) - x, height: Math.min(innerHeight, r.bottom + pad) - y };
      });
      await stage.screenshot({ path: `${OUT}/${name}.png`, clip, omitBackground: true, animations: "allow" });
      await stage.mouse.move(0, 0);
      console.log(`shot ${name}`);
      continue;
    }
    const { action, popupOnly = false, viewport = STAGE } = SETUP[name] ?? {};
    await page.setViewportSize(viewport);
    const response = await page.goto(`${BASE_URL}/og/stage/${name}-demo`, { waitUntil: "networkidle" });
    if (!response?.ok()) throw new Error(`stage returned ${response?.status()}`);
    await page.waitForTimeout(800);

    const trigger = page.locator("[data-capture] [data-slot$='-trigger'], [data-capture] button").first();
    if (action === "click") await trigger.click();
    if (action === "right-click") await trigger.click({ button: "right" });
    if (action === "hover") await trigger.hover();
    if (action) await page.waitForTimeout(900);
    await page.addStyleTag({ content: CAPTURE_CSS });
    // An orb is the picture; the switch under it that turns on the microphone isn't.
    if (name.endsWith("-orb")) await page.addStyleTag({ content: "[data-capture] > div > * > :has([role=switch]) { display: none; }" });
    // The trigger an overlay covers would show through its edges; only what opened is kept.
    if (popupOnly) await page.addStyleTag({ content: "[data-capture] > div { visibility: hidden; }" });

    // Crop to the demo plus anything it opened (popups render outside it), with room around them.
    // The demo's own page-sized wrappers and its focus guards (1px boxes) don't count; a popup
    // counts at any size. With nothing left, a page-sized demo keeps the whole stage.
    const { clip, opened } = await page.evaluate((popupOnly) => {
      const visible = (r) => r.width * r.height > 16;
      const demo = popupOnly
        ? []
        : [...document.querySelectorAll("[data-capture] > div > *")]
            .map((el) => el.getBoundingClientRect())
            .filter((r) => visible(r) && r.width < innerWidth * 0.95 && r.height < innerHeight * 0.95);
      const popups = [...document.querySelectorAll("[data-slot$='-content'], [data-slot$='-popup'], [data-slot='toast']")]
        .filter((el) => !el.closest("[data-capture]"))
        .map((el) => el.getBoundingClientRect())
        .filter(visible);
      const boxes = [...demo, ...popups];
      const opened = popups.length > 0;
      if (!boxes.length) return { clip: { x: 0, y: 0, width: innerWidth, height: innerHeight }, opened };
      const pad = 40;
      const x = Math.max(0, Math.min(...boxes.map((r) => r.left)) - pad);
      const y = Math.max(0, Math.min(...boxes.map((r) => r.top)) - pad);
      const right = Math.min(innerWidth, Math.max(...boxes.map((r) => r.right)) + pad);
      const bottom = Math.min(innerHeight, Math.max(...boxes.map((r) => r.bottom)) + pad);
      return { clip: { x, y, width: right - x, height: bottom - y }, opened };
    }, popupOnly);
    // A changed demo can leave the click on the wrong button: never save a trigger or a blank.
    if (action && !opened) throw new Error(`the ${action} opened nothing; check the trigger in SETUP`);

    await page.screenshot({ path: `${OUT}/${name}.png`, clip, omitBackground: true });
    console.log(`shot ${name}`);
  } catch (error) {
    failed++;
    console.error(`FAILED ${name}: ${error instanceof Error ? error.message : error}`);
  }
  await page.mouse.move(0, 0);
}

await browser.close();
if (failed) process.exit(1);
