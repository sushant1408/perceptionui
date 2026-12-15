// @vitest-environment happy-dom
import { act } from "react";
import { createRoot } from "react-dom/client";
import { afterEach, beforeEach, expect, onTestFinished, test } from "vitest";
import { Image } from "./image";

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

// happy-dom never fetches images and calls every one complete; a browser calls an image in flight
// incomplete, which is what these tests start from.
const proto = HTMLImageElement.prototype;
const ownComplete = Object.getOwnPropertyDescriptor(proto, "complete");
beforeEach(() => {
  Object.defineProperty(proto, "complete", { configurable: true, get: () => false });
});

afterEach(() => {
  document.body.innerHTML = "";
  if (ownComplete) Object.defineProperty(proto, "complete", ownComplete);
  else delete (proto as { complete?: boolean }).complete;
});

async function render(node: React.ReactNode) {
  const host = document.body.appendChild(document.createElement("div"));
  await act(async () => createRoot(host).render(node));
  return host;
}

const wrapper = (host: HTMLElement) => host.querySelector<HTMLElement>("[data-slot=image]")!;

test("an image still in flight is hidden and pulses before the first paint, then fades in", async () => {
  const host = await render(<Image src="/a.jpg" alt="A" ratio={1} />);
  const wrapper = host.querySelector<HTMLElement>("[data-slot=image]")!;
  expect(wrapper.dataset.status).toBe("loading");
  const image = host.querySelector("img")!;
  expect(image.className).toContain("opacity-0");
  for (const name of ["transition-opacity", "duration-150", "ease-out", "motion-reduce:transition-none"]) expect(image.className).toContain(name);
});

test("a load event shows the image", async () => {
  const host = await render(<Image src="/team.jpg" alt="Team" ratio={1} />);
  await act(async () => host.querySelector("img")!.dispatchEvent(new Event("load")));
  expect(wrapper(host).dataset.status).toBe("loaded");
  expect(host.querySelector("img")!.className).not.toContain("opacity-0");
});

test("an error shows the fallback, still announced by its alt", async () => {
  const host = await render(<Image src="/missing.jpg" alt="Team offsite in Lisbon" ratio={1} />);
  await act(async () => host.querySelector("img")!.dispatchEvent(new Event("error")));
  expect(wrapper(host).dataset.status).toBe("error");
  expect(host.querySelector("img")).toBeNull();
  expect(host.querySelector("[role=img]")?.getAttribute("aria-label")).toBe("Team offsite in Lisbon");
});

test("a cached image shows at once with no pulse and no fade", async () => {
  const natural = Object.getOwnPropertyDescriptor(proto, "naturalWidth");
  Object.defineProperty(proto, "complete", { configurable: true, get: () => true });
  Object.defineProperty(proto, "naturalWidth", { configurable: true, get: () => 640 });
  onTestFinished(() => {
    if (natural) Object.defineProperty(proto, "naturalWidth", natural);
    else delete (proto as { naturalWidth?: number }).naturalWidth;
  });

  const host = await render(<Image src="/cached.jpg" alt="Cached" ratio={1} />);
  expect(wrapper(host).dataset.status).toBe("loaded");
  expect(host.querySelector("img")!.className).not.toContain("transition-opacity");
});

test("a new src starts loading again", async () => {
  const host = document.body.appendChild(document.createElement("div"));
  const root = createRoot(host);
  await act(async () => root.render(<Image src="/one.jpg" alt="One" ratio={1} />));
  await act(async () => host.querySelector("img")!.dispatchEvent(new Event("load")));
  await act(async () => root.render(<Image src="/two.jpg" alt="Two" ratio={1} />));
  expect(wrapper(host).dataset.status).toBe("loading");
});

test("render swaps the image element", async () => {
  // The alt comes from Image, which merges it into the element given to render.
  // eslint-disable-next-line jsx-a11y/alt-text
  const host = await render(<Image src="/a.jpg" alt="A" ratio={1} render={<img data-custom="yes" />} />);
  expect(host.querySelector("img")!.dataset.custom).toBe("yes");
  expect(host.querySelector("img")!.getAttribute("src")).toBe("/a.jpg");
});
