// Screenshots each component's demo for its share image, into src/components/og/shots.
//
//   pnpm og:shots                 every component
//   pnpm og:shots dialog toast    only these
//
// Needs the dev server running (pnpm dev), or BASE_URL pointing at a build. Drives your installed
// Chrome through playwright-core, so nothing is downloaded. Commit the PNGs it writes.
import { mkdirSync, readdirSync } from "node:fs";
import { chromium } from "playwright-core";

const BASE_URL = process.env.BASE_URL ?? "http://localhost:3000";
const OUT = "src/components/og/shots";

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
const wanted = process.argv.slice(2);
const unknown = wanted.filter((name) => !pages.includes(name));
if (unknown.length) {
  console.error(`No component page for: ${unknown.join(", ")}`);
  process.exit(1);
}
const names = wanted.length ? wanted : pages;

mkdirSync(OUT, { recursive: true });
const browser = await chromium.launch({ channel: "chrome" });
const context = await browser.newContext({
  viewport: STAGE,
  deviceScaleFactor: 2,
  colorScheme: "dark",
  reducedMotion: "reduce",
});
await context.addInitScript(() => localStorage.setItem("theme", "dark"));
const page = await context.newPage();

let failed = 0;
for (const name of names) {
  try {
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
