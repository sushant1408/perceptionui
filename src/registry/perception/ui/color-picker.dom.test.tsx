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
  ColorPickerGradient,
  ColorPickerHue,
  ColorPickerInput,
  ColorPickerModes,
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

/** The stops bar as 200px wide at the origin, 12px tall. */
function layOutBar() {
  const original = Element.prototype.getBoundingClientRect;
  Element.prototype.getBoundingClientRect = function (this: Element) {
    if (this.getAttribute("data-slot") !== "color-picker-stops") return original.call(this);
    return { left: 0, top: 0, right: 200, bottom: 12, width: 200, height: 12, x: 0, y: 0, toJSON() {} } as DOMRect;
  };
  onTestFinished(() => {
    Element.prototype.getBoundingClientRect = original;
  });
}

const Both = (props: React.ComponentProps<typeof ColorPicker>) => (
  <ColorPicker modes={["solid", "gradient"]} {...props}>
    <ColorPickerModes />
    <ColorPickerGradient />
    <ColorPickerArea />
    <ColorPickerHue />
    <ColorPickerAlpha />
    <ColorPickerInput />
  </ColorPicker>
);
const tabs = (host: HTMLElement) => [...host.querySelectorAll<HTMLElement>("[role=tab]")];
const tab = (host: HTMLElement, name: string) => tabs(host).find((t) => t.textContent === name)!;
const stops = (host: HTMLElement) => [...host.querySelectorAll<HTMLElement>("[data-slot=color-picker-stop]")];
const bar = (host: HTMLElement) => host.querySelector<HTMLElement>("[data-slot=color-picker-stops]")!;
const addButton = (host: HTMLElement) => host.querySelector<HTMLButtonElement>('[aria-label="Add stop"]')!;
const five = "linear-gradient(90deg, #ff0000 0%, #ffff00 25%, #00ff00 50%, #0000ff 75%, #ff00ff 100%)";

test("one mode shows no tabs; two show them in order", async () => {
  const one = await render(
    <ColorPicker>
      <ColorPickerModes />
    </ColorPicker>,
  );
  expect(tabs(one)).toHaveLength(0);
  const host = await render(<Both modes={["gradient", "solid"]} />);
  expect(tabs(host).map((t) => t.textContent)).toEqual(["Gradient", "Color"]);
});

test("a gradient value opens the Gradient tab, a color the Color tab", async () => {
  function Parent() {
    const [value, setValue] = useState("#3b82f6");
    return (
      <>
        <button type="button" onClick={() => setValue("linear-gradient(to right, red, blue)")}>
          Gradient
        </button>
        <Both value={value} onValueChange={setValue} />
      </>
    );
  }
  const host = await render(<Parent />);
  expect(tab(host, "Color").getAttribute("aria-selected")).toBe("true");
  expect(stops(host)).toHaveLength(0);
  await act(async () => host.querySelector<HTMLButtonElement>("button")!.click());
  expect(tab(host, "Gradient").getAttribute("aria-selected")).toBe("true");
  expect(stops(host)).toHaveLength(2);
});

test("a value the picker can't show is ignored with a warning", async () => {
  const warn = vi.spyOn(console, "warn").mockImplementation(() => {});
  onTestFinished(() => warn.mockRestore());
  const host = await render(<Both defaultValue="repeating-linear-gradient(red, blue 10%)" />);
  expect(warn).toHaveBeenCalledWith(expect.stringContaining("repeating-linear-gradient"));
  expect(text(host).value).toBe("#000000");
  const solidOnly = await render(<Area defaultValue="linear-gradient(red, blue)" />);
  expect(warn).toHaveBeenCalledTimes(2);
  expect(input(solidOnly, "Brightness").value).toBe("0");
});

test("the first visit to Gradient seeds from the color; Color keeps the last solid color", async () => {
  const onValueChange = vi.fn();
  const host = await render(<Both defaultValue="#3b82f6" onValueChange={onValueChange} />);
  await act(async () => tab(host, "Gradient").click());
  expect(onValueChange.mock.calls.at(-1)![0]).toMatch(/^linear-gradient\(90deg in oklch, #3b82f6 0%, #[0-9a-f]{6} 100%\)$/);
  await act(async () => tab(host, "Color").click());
  expect(onValueChange.mock.calls.at(-1)![0]).toBe("#3b82f6");
  await act(async () => tab(host, "Gradient").click());
  expect(stops(host)).toHaveLength(2);
});

test("the area edits the selected stop only", async () => {
  const onValueChange = vi.fn();
  const host = await render(<Both defaultValue="linear-gradient(90deg, #ff0000 0%, #0000ff 100%)" onValueChange={onValueChange} />);
  await act(async () => stops(host)[1].focus());
  await type(text(host), "#00ff00");
  await key(text(host), "Enter");
  expect(onValueChange.mock.calls.at(-1)![0]).toBe("linear-gradient(90deg in oklch, #ff0000 0%, #00ff00 100%)");
});

test("clicking the bar adds a stop with the color there and selects it", async () => {
  layOutBar();
  const onValueChange = vi.fn();
  const host = await render(<Both defaultValue="linear-gradient(90deg, #000000 0%, #ffffff 100%)" onValueChange={onValueChange} />);
  await pointer(bar(host), "pointerdown", 100, 6);
  await pointer(bar(host), "pointerup", 100, 6);
  expect(stops(host)).toHaveLength(3);
  const added = stops(host).find((s) => s.getAttribute("aria-valuenow") === "50")!;
  expect(added.getAttribute("aria-label")).toBe("Stop 2 of 3");
  expect(text(host).value).not.toBe("#000000");
  expect(onValueChange.mock.calls.at(-1)![1].gradient.stops).toHaveLength(3);
});

test("at five stops the bar adds nothing and the add button is disabled", async () => {
  layOutBar();
  const host = await render(<Both defaultValue={five} />);
  expect(stops(host)).toHaveLength(5);
  await pointer(bar(host), "pointerdown", 30, 6);
  await pointer(bar(host), "pointerup", 30, 6);
  expect(stops(host)).toHaveLength(5);
  expect(addButton(host).getAttribute("aria-disabled") === "true" || addButton(host).disabled).toBe(true);
  await act(async () => addButton(host).click());
  expect(stops(host)).toHaveLength(5);
});

test("the add button adds a stop in the widest gap", async () => {
  const host = await render(<Both defaultValue="linear-gradient(90deg, #ff0000 0%, #00ff00 20%, #0000ff 100%)" />);
  await act(async () => addButton(host).click());
  expect(stops(host).map((s) => s.getAttribute("aria-valuenow"))).toContain("60");
});

test("at two stops Delete and dragging off do nothing", async () => {
  layOutBar();
  const host = await render(<Both defaultValue="linear-gradient(90deg, #ff0000 0%, #0000ff 100%)" />);
  await act(async () => stops(host)[0].focus());
  await key(stops(host)[0], "Delete");
  expect(stops(host)).toHaveLength(2);
  await pointer(stops(host)[1], "pointerdown", 200, 6);
  await pointer(bar(host), "pointermove", 200, 80);
  await pointer(bar(host), "pointerup", 200, 80);
  expect(stops(host)).toHaveLength(2);
});

test("Delete removes the selected stop and selects its neighbor", async () => {
  const host = await render(<Both defaultValue="linear-gradient(90deg, #ff0000 0%, #00ff00 50%, #0000ff 100%)" />);
  const middle = stops(host).find((s) => s.getAttribute("aria-valuenow") === "50")!;
  await act(async () => middle.focus());
  await key(middle, "Backspace");
  expect(stops(host)).toHaveLength(2);
  expect(text(host).value).toBe("#0000ff");
});

test("dragging a stop 32px off the bar fades it and releasing removes it", async () => {
  layOutBar();
  const host = await render(<Both defaultValue="linear-gradient(90deg, #ff0000 0%, #00ff00 50%, #0000ff 100%)" />);
  const middle = stops(host).find((s) => s.getAttribute("aria-valuenow") === "50")!;
  await pointer(middle, "pointerdown", 100, 6);
  await pointer(bar(host), "pointermove", 120, 30);
  expect(middle.hasAttribute("data-leaving")).toBe(false);
  expect(middle.getAttribute("aria-valuenow")).toBe("60");
  await pointer(bar(host), "pointermove", 120, 60);
  expect(middle.hasAttribute("data-leaving")).toBe(true);
  await pointer(bar(host), "pointerup", 120, 60);
  expect(stops(host)).toHaveLength(2);
});

test("each stop is a slider the arrows move 1% and Shift 10%", async () => {
  const host = await render(<Both defaultValue="linear-gradient(90deg, #ff0000 0%, #0000ff 100%)" />);
  const first = stops(host)[0];
  expect(first.getAttribute("role")).toBe("slider");
  expect(first.getAttribute("aria-valuetext")).toBe("#ff0000 at 0%");
  await act(async () => first.focus());
  await key(first, "ArrowRight");
  expect(first.getAttribute("aria-valuenow")).toBe("1");
  await key(first, "ArrowRight", true);
  expect(first.getAttribute("aria-valuenow")).toBe("11");
  await key(first, "End");
  expect(first.getAttribute("aria-valuenow")).toBe("100");
});

test("radial disables the angle field", async () => {
  const host = await render(<Both defaultValue="radial-gradient(circle, #ff0000, #0000ff)" />);
  expect(input(host, "Angle in degrees").disabled).toBe(true);
  const linear = await render(<Both defaultValue="linear-gradient(45deg, #ff0000, #0000ff)" />);
  expect(linear.querySelector<HTMLInputElement>('input[aria-label="Angle in degrees"]')!.value).toBe("45");
});

test("onValueChange reports the gradient with its stops in position order", async () => {
  const onValueChange = vi.fn();
  const host = await render(<Both defaultValue="linear-gradient(90deg, #ff0000 0%, #0000ff 50%)" onValueChange={onValueChange} />);
  const first = stops(host)[0];
  await act(async () => first.focus());
  for (let i = 0; i < 6; i++) await key(first, "ArrowRight", true);
  const [value, details] = onValueChange.mock.calls.at(-1)!;
  expect(value).toBe("linear-gradient(90deg in oklch, #0000ff 50%, #ff0000 60%)");
  expect(details.mode).toBe("gradient");
  expect(details.gradient.type).toBe("linear");
  expect(details.gradient.stops.map((stop: { position: number }) => stop.position)).toEqual([50, 60]);
});

test("disabled reaches the stops and the add button", async () => {
  const host = await render(<Both disabled defaultValue="linear-gradient(90deg, #ff0000 0%, #0000ff 100%)" />);
  expect(stops(host).every((s) => s.getAttribute("aria-disabled") === "true")).toBe(true);
  expect(addButton(host).disabled || addButton(host).getAttribute("aria-disabled") === "true").toBe(true);
  expect(input(host, "Angle in degrees").disabled).toBe(true);
});

test("a key press commits the value it made, not the one before it", async () => {
  const onValueChange = vi.fn();
  const onValueCommit = vi.fn();
  const host = await render(<Full defaultValue="#3b82f6" defaultFormat="rgb" onValueChange={onValueChange} onValueCommit={onValueCommit} />);
  const hue = input(host, "Hue");
  await act(async () => hue.focus());
  await key(hue, "ArrowRight");
  expect(onValueCommit).toHaveBeenLastCalledWith(onValueChange.mock.calls.at(-1)![0]);
  expect(onValueCommit.mock.calls.at(-1)![0]).not.toBe("rgb(59, 130, 246)");
  const red = input(host, "Red channel");
  await act(async () => red.focus());
  await key(red, "ArrowUp");
  expect(onValueCommit.mock.calls.at(-1)![0]).toBe(onValueChange.mock.calls.at(-1)![0]);
  expect(onValueCommit.mock.calls.at(-1)![0]).toMatch(/^rgb\(60, /);
});

test("typing an OKLCH lightness keeps the chroma", async () => {
  const onValueCommit = vi.fn();
  const host = await render(<Full defaultValue="#3b82f6" defaultFormat="oklch" onValueCommit={onValueCommit} />);
  const lightness = input(host, "Lightness channel");
  await act(async () => lightness.focus());
  for (const text of ["", "0", "0.", "0.6"]) await type(input(host, "Lightness channel"), text);
  await blur(input(host, "Lightness channel"));
  const chroma = Number(input(host, "Chroma channel").value);
  expect(chroma).toBeGreaterThan(0.15);
  expect(onValueCommit.mock.calls.at(-1)![0]).toMatch(/^oklch\(0\.6\d* 0\.1[5-9]/);
});

test("a disabled Field's picker submits nothing", async () => {
  const host = await render(
    <Field disabled>
      <FieldLabel>Brand color</FieldLabel>
      <Full name="brand" defaultValue="#3b82f6" />
    </Field>,
  );
  expect(host.querySelector<HTMLInputElement>('input[type=hidden][name="brand"]')!.disabled).toBe(true);
});

test("stops follow their position in the tab order", async () => {
  const host = await render(<Both defaultValue="linear-gradient(90deg, #ff0000 0%, #0000ff 100%)" />);
  await act(async () => addButton(host).click());
  expect(stops(host).map((s) => s.getAttribute("aria-label"))).toEqual(["Stop 1 of 3", "Stop 2 of 3", "Stop 3 of 3"]);
});

test("a typed color applies before a click picks another stop or adds one", async () => {
  layOutBar();
  const onValueChange = vi.fn();
  const host = await render(<Both defaultValue="linear-gradient(90deg, #ff0000 0%, #0000ff 100%)" onValueChange={onValueChange} />);
  await act(async () => stops(host)[0].focus());
  await act(async () => text(host).focus());
  await type(text(host), "#00ff00");
  await pointer(stops(host)[1], "pointerdown", 200, 6);
  await pointer(bar(host), "pointerup", 200, 6);
  expect(onValueChange.mock.calls.at(-1)![0]).toContain("#00ff00 0%");
  expect(text(host).value).toBe("#0000ff");

  await act(async () => text(host).focus());
  await type(text(host), "#ffff00");
  await pointer(bar(host), "pointerdown", 100, 6);
  await pointer(bar(host), "pointerup", 100, 6);
  expect(stops(host)).toHaveLength(3);
  expect(onValueChange.mock.calls.at(-1)![0]).toContain("#ffff00 100%");
});

test("with alpha off, nothing is drawn see-through", async () => {
  const solid = await render(
    <ColorPicker alpha={false} defaultValue="#ff000080">
      <ColorPickerPreview />
    </ColorPicker>,
  );
  const swatch = solid.querySelector<HTMLElement>("[data-slot=color-picker-preview] span")!;
  expect(swatch.style.background).not.toMatch(/#[0-9a-f]{8}|rgba|\/ 0\./);
  const gradient = await render(<Both alpha={false} defaultValue="linear-gradient(90deg, transparent, red)" />);
  const fill = bar(gradient).querySelector<HTMLElement>("span")!;
  expect(fill.style.background).not.toMatch(/#[0-9a-f]{8}\b/);
});

test("a disabled picker keeps its selected stop when a stop is focused", async () => {
  const host = await render(<Both disabled defaultValue="linear-gradient(90deg, #ff0000 0%, #0000ff 100%)" />);
  await act(async () => stops(host)[1].focus());
  expect(text(host).value).toBe("#ff0000");
});

test("Enter in the angle field commits", async () => {
  const onValueCommit = vi.fn();
  const host = await render(<Both defaultValue="linear-gradient(90deg, #ff0000 0%, #0000ff 100%)" onValueCommit={onValueCommit} />);
  const angle = input(host, "Angle in degrees");
  await act(async () => angle.focus());
  await type(angle, "45");
  await key(angle, "Enter");
  expect(onValueCommit).toHaveBeenLastCalledWith("linear-gradient(45deg in oklch, #ff0000 0%, #0000ff 100%)");
});
