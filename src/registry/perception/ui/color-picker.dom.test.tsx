// @vitest-environment happy-dom
import { act, useState } from "react";
import { createRoot } from "react-dom/client";
import { afterEach, expect, onTestFinished, test, vi } from "vitest";
import {
  ColorPicker,
  ColorPickerAlpha,
  ColorPickerArea,
  ColorPickerChannels,
  ColorPickerEyeDropper,
  ColorPickerFormat,
  ColorPickerHue,
  ColorPickerInput,
  ColorPickerPreview,
  ColorPickerSwatches,
} from "./color-picker";
import { Field, FieldDescription, FieldLabel } from "./field";

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

afterEach(() => {
  document.body.innerHTML = "";
});

async function render(node: React.ReactNode) {
  const host = document.body.appendChild(document.createElement("div"));
  await act(async () => createRoot(host).render(node));
  return host;
}

/** The area as a 200px square at the origin, since happy-dom has no layout. */
function layOutArea() {
  const original = Element.prototype.getBoundingClientRect;
  Element.prototype.getBoundingClientRect = function (this: Element) {
    if (this.getAttribute("data-slot") !== "color-picker-area") return original.call(this);
    return { left: 0, top: 0, right: 200, bottom: 200, width: 200, height: 200, x: 0, y: 0, toJSON() {} } as DOMRect;
  };
  onTestFinished(() => {
    Element.prototype.getBoundingClientRect = original;
  });
}

const area = (host: HTMLElement) => host.querySelector<HTMLElement>("[data-slot=color-picker-area]")!;
const input = (host: HTMLElement, label: string) => host.querySelector<HTMLInputElement>(`input[aria-label="${label}"]`)!;
const pointer = (target: HTMLElement, type: string, x: number, y: number) =>
  act(async () => {
    target.dispatchEvent(new PointerEvent(type, { clientX: x, clientY: y, pointerId: 1, pointerType: "mouse", bubbles: true }));
  });
const key = (target: HTMLElement, name: string, shiftKey = false) =>
  act(async () => {
    target.dispatchEvent(new KeyboardEvent("keydown", { key: name, shiftKey, bubbles: true, cancelable: true }));
  });

const Area = (props: React.ComponentProps<typeof ColorPicker>) => (
  <ColorPicker {...props}>
    <ColorPickerArea />
    <ColorPickerPreview />
    <ColorPickerHue />
    <ColorPickerAlpha />
  </ColorPicker>
);

test("the area is two labelled range inputs that the arrow keys move 1% and Shift 10%", async () => {
  const onValueChange = vi.fn();
  const host = await render(<Area defaultValue="#804040" onValueChange={onValueChange} />);
  const saturation = input(host, "Saturation");
  const brightness = input(host, "Brightness");
  expect(saturation.type).toBe("range");
  expect(brightness.type).toBe("range");
  expect(saturation.value).toBe("50");
  await key(saturation, "ArrowRight");
  expect(saturation.value).toBe("51");
  await key(saturation, "ArrowRight", true);
  expect(saturation.value).toBe("61");
  await key(brightness, "ArrowUp", true);
  expect(brightness.value).toBe("60");
  expect(onValueChange).toHaveBeenCalled();
});

test("dragging the area to black and back keeps the saturation", async () => {
  layOutArea();
  const host = await render(<Area defaultValue="#3b82f6" />);
  const hue = input(host, "Hue").value;
  await pointer(area(host), "pointerdown", 150, 50);
  await pointer(area(host), "pointermove", 150, 200);
  expect(input(host, "Brightness").value).toBe("0");
  await pointer(area(host), "pointermove", 150, 50);
  await pointer(area(host), "pointerup", 150, 50);
  expect(input(host, "Saturation").value).toBe("75");
  expect(input(host, "Hue").value).toBe(hue);
});

test("a controlled parent echoing the value doesn't move the thumb", async () => {
  layOutArea();
  function Parent() {
    const [value, setValue] = useState("#3b82f6");
    return <Area value={value} onValueChange={setValue} />;
  }
  const host = await render(<Parent />);
  const hue = input(host, "Hue").value;
  await pointer(area(host), "pointerdown", 10, 10);
  for (let x = 12; x <= 30; x += 2) {
    await pointer(area(host), "pointermove", x, 10);
    expect(input(host, "Saturation").value).toBe(String(x / 2));
  }
  await pointer(area(host), "pointermove", 0, 200);
  await pointer(area(host), "pointermove", 0, 10);
  expect(input(host, "Hue").value).toBe(hue);
});

test("a new value from the parent applies", async () => {
  function Parent() {
    const [value, setValue] = useState("#3b82f6");
    return (
      <>
        <button type="button" onClick={() => setValue("#ff0000")}>
          Red
        </button>
        <Area value={value} onValueChange={setValue} />
      </>
    );
  }
  const host = await render(<Parent />);
  await act(async () => host.querySelector("button")!.click());
  expect(input(host, "Hue").value).toBe("0");
  expect(input(host, "Saturation").value).toBe("100");
});

test("onValueCommit fires once when a drag ends", async () => {
  layOutArea();
  const onValueCommit = vi.fn();
  const host = await render(<Area defaultValue="#3b82f6" onValueCommit={onValueCommit} />);
  await pointer(area(host), "pointerdown", 20, 20);
  await pointer(area(host), "pointermove", 40, 40);
  await pointer(area(host), "pointermove", 60, 60);
  expect(onValueCommit).not.toHaveBeenCalled();
  await pointer(area(host), "pointerup", 60, 60);
  expect(onValueCommit).toHaveBeenCalledTimes(1);
  expect(onValueCommit.mock.calls[0][0]).toMatch(/^#[0-9a-f]{6}$/);
});

test("onValueChange reports the value in the format and the color in oklch", async () => {
  const onValueChange = vi.fn();
  const host = await render(<Area defaultValue="#3b82f6" defaultFormat="rgb" onValueChange={onValueChange} />);
  await key(input(host, "Saturation"), "ArrowLeft");
  const [value, details] = onValueChange.mock.calls.at(-1)!;
  expect(value).toMatch(/^rgb\(/);
  expect(details.mode).toBe("solid");
  expect(details.color.l).toBeGreaterThan(0);
  expect(details.color.alpha).toBe(1);
});

test("alpha false renders no Alpha slider and reports opaque hex", async () => {
  const onValueChange = vi.fn();
  const host = await render(<Area alpha={false} defaultValue="#3b82f680" onValueChange={onValueChange} />);
  expect(host.querySelector("[data-slot=color-picker-alpha]")).toBeNull();
  await key(input(host, "Saturation"), "ArrowLeft");
  expect(onValueChange.mock.calls.at(-1)![0]).toMatch(/^#[0-9a-f]{6}$/);
});

test("disabled reaches the area and both sliders", async () => {
  const host = await render(<Area disabled defaultValue="#3b82f6" />);
  expect(input(host, "Saturation").disabled).toBe(true);
  expect(input(host, "Brightness").disabled).toBe(true);
  expect(input(host, "Hue").disabled).toBe(true);
  expect(input(host, "Opacity").disabled).toBe(true);
});

test("name submits the value in the current format", async () => {
  const host = await render(
    <form>
      <Area name="brand" defaultValue="#3b82f6" defaultFormat="oklch" />
    </form>,
  );
  const data = new FormData(host.querySelector("form")!);
  expect(String(data.get("brand"))).toMatch(/^oklch\(0\.62/);
});

const Full = (props: React.ComponentProps<typeof ColorPicker>) => (
  <ColorPicker {...props}>
    <ColorPickerArea />
    <ColorPickerHue />
    <ColorPickerAlpha />
    <ColorPickerFormat />
    <ColorPickerInput>
      <ColorPickerEyeDropper />
    </ColorPickerInput>
    <ColorPickerChannels />
    <ColorPickerSwatches colors={["#ef4444", "#ffffff", "#000000"]} />
  </ColorPicker>
);
const text = (host: HTMLElement) => host.querySelector<HTMLInputElement>("[data-slot=color-picker-input] input")!;
const type = (target: HTMLInputElement, value: string) =>
  act(async () => {
    const set = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "value")!.set!;
    set.call(target, value);
    target.dispatchEvent(new Event("input", { bubbles: true }));
  });
const blur = (target: HTMLElement) =>
  act(async () => {
    target.dispatchEvent(new FocusEvent("focusout", { bubbles: true }));
    target.dispatchEvent(new FocusEvent("blur"));
  });

test("the input applies on Enter and blur, marks junk invalid, and Escape puts back", async () => {
  const onValueCommit = vi.fn();
  const host = await render(<Full defaultValue="#3b82f6" onValueCommit={onValueCommit} />);
  await type(text(host), "#ff0000");
  await key(text(host), "Enter");
  expect(onValueCommit).toHaveBeenLastCalledWith("#ff0000");
  await type(text(host), "lime");
  await blur(text(host));
  expect(onValueCommit).toHaveBeenLastCalledWith("#00ff00");
  await type(text(host), "not a color");
  await key(text(host), "Enter");
  expect(text(host).getAttribute("aria-invalid")).toBe("true");
  await key(text(host), "Escape");
  expect(text(host).value).toBe("#00ff00");
  expect(text(host).hasAttribute("aria-invalid")).toBe(false);
});

test("a typed color in another syntax keeps the current format", async () => {
  const host = await render(<Full defaultValue="#3b82f6" />);
  await type(text(host), "rgb(255 0 0)");
  await key(text(host), "Enter");
  expect(text(host).value).toBe("#ff0000");
});

test("the format select rewrites the value", async () => {
  const onValueChange = vi.fn();
  const onFormatChange = vi.fn();
  function Controlled() {
    const [format, setFormat] = useState<"hex" | "rgb" | "hsl" | "oklch">("hex");
    return (
      <>
        <button type="button" onClick={() => setFormat("hsl")}>
          HSL
        </button>
        <Full defaultValue="#3b82f6" format={format} onFormatChange={onFormatChange} onValueChange={onValueChange} />
      </>
    );
  }
  const host = await render(<Controlled />);
  await act(async () => host.querySelector<HTMLButtonElement>("button")!.click());
  expect(text(host).value).toMatch(/^hsl\(/);
  expect(host.querySelector("[data-slot=color-picker-format]")!.textContent).toContain("hsl");
});

test("channels follow the format, clamp, and hue wraps", async () => {
  const host = await render(<Full defaultValue="#3b82f6" defaultFormat="hsl" />);
  const hue = input(host, "Hue channel");
  expect(input(host, "Saturation channel")).toBeTruthy();
  expect(input(host, "Opacity channel")).toBeTruthy();
  await type(hue, "365");
  await blur(hue);
  expect(input(host, "Hue channel").value).toBe("5");
  const rgb = await render(<Full defaultValue="#3b82f6" defaultFormat="rgb" alpha={false} />);
  const red = rgb.querySelector<HTMLInputElement>('input[aria-label="Red channel"]')!;
  expect(red.value).toBe("59");
  await type(red, "999");
  await blur(red);
  expect(rgb.querySelector<HTMLInputElement>('input[aria-label="Red channel"]')!.value).toBe("255");
  expect(rgb.querySelector('input[aria-label="Opacity channel"]')).toBeNull();
});

test("the eyedropper renders only where the browser has one, after mount", async () => {
  const without = await render(<Full defaultValue="#3b82f6" />);
  expect(without.querySelector('[aria-label="Pick a color from the screen"]')).toBeNull();
  const open = vi.fn().mockResolvedValue({ sRGBHex: "#ff00ff" });
  (window as unknown as { EyeDropper: unknown }).EyeDropper = class {
    open = open;
  };
  onTestFinished(() => {
    delete (window as unknown as { EyeDropper?: unknown }).EyeDropper;
  });
  const host = await render(<Full defaultValue="#3b82f6" />);
  const button = host.querySelector<HTMLButtonElement>('[aria-label="Pick a color from the screen"]')!;
  expect(button).toBeTruthy();
  await act(async () => button.click());
  expect(text(host).value).toBe("#ff00ff");
});

test("a swatch sets the color and is marked pressed", async () => {
  const host = await render(<Full defaultValue="#3b82f6" />);
  const red = host.querySelector<HTMLButtonElement>('[data-slot=color-picker-swatch][aria-label="#ef4444"]')!;
  expect(red.getAttribute("aria-pressed")).toBe("false");
  await act(async () => red.click());
  expect(red.getAttribute("aria-pressed")).toBe("true");
  expect(text(host).value).toBe("#ef4444");
});

test("white and black swatches keep the hue", async () => {
  const host = await render(<Full defaultValue="#3b82f6" />);
  const hue = input(host, "Hue").value;
  await act(async () => host.querySelector<HTMLButtonElement>('[aria-label="#ffffff"]')!.click());
  expect(input(host, "Hue").value).toBe(hue);
  await act(async () => host.querySelector<HTMLButtonElement>('[aria-label="#000000"]')!.click());
  expect(input(host, "Hue").value).toBe(hue);
});

test("inside a Field the label names only the text input, and disabled reaches every part", async () => {
  const host = await render(
    <Field>
      <FieldLabel>Brand color</FieldLabel>
      <Full defaultValue="#3b82f6" />
      <FieldDescription>Used for buttons.</FieldDescription>
    </Field>,
  );
  const label = host.querySelector("label")!;
  expect(label.htmlFor).toBe(text(host).id);
  const ids = [...host.querySelectorAll("input")].map((el) => el.id).filter(Boolean);
  expect(new Set(ids).size).toBe(ids.length);
  expect(text(host).getAttribute("aria-describedby")).toBeTruthy();

  const off = await render(
    <Field disabled>
      <FieldLabel>Brand color</FieldLabel>
      <Full defaultValue="#3b82f6" />
    </Field>,
  );
  const enabled = [...off.querySelectorAll<HTMLInputElement | HTMLButtonElement>("input:not([type=hidden]), button")].filter((el) => !el.disabled);
  expect(enabled.map((el) => el.getAttribute("aria-label") ?? el.textContent)).toEqual([]);
});
