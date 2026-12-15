import { readFileSync } from "node:fs";
import ts from "typescript";
import { describe, expect, test } from "vitest";
import { applyControls, setAttribute } from "./code";
import { controlsLoaders } from "./controls-index";
import { defaults } from "./defaults";
import type { Control, ControlsDef, ControlValue } from "./types";

const demo = (name: string) => readFileSync(`src/registry/perception/examples/${name}-demo.tsx`, "utf8");

/** Problems TypeScript finds while parsing, so a rewrite that breaks the JSX fails loudly. */
function syntaxErrors(source: string) {
  const file = ts.createSourceFile("demo.tsx", source, ts.ScriptTarget.Latest, true, ts.ScriptKind.TSX);
  return (file as unknown as { parseDiagnostics: ts.Diagnostic[] }).parseDiagnostics.map((d) =>
    ts.flattenDiagnosticMessageText(d.messageText, "\n"),
  );
}

/** Every value a control can take other than its default. */
function otherValues(control: Control): ControlValue[] {
  if (control.kind === "select") return control.options.filter((option) => option !== control.default);
  if (control.kind === "toggle") return [!control.default];
  const values: number[] = [];
  for (let n = control.min; n <= control.max; n += control.step ?? 1) if (n !== control.default) values.push(n);
  return values;
}

describe("setAttribute", () => {
  test("adds a prop after the tag name on a one-line tag", () => {
    expect(setAttribute('<Button size="sm">Save</Button>', "Button", "variant", "outline")).toBe(
      '<Button variant="outline" size="sm">Save</Button>',
    );
  });

  test("replaces a prop in place, and writes booleans, numbers and expressions as JSX does", () => {
    const tag = '<ToggleGroup multiple variant="outline" spacing={2}>';
    expect(setAttribute(tag, "ToggleGroup", "variant", "default")).toBe('<ToggleGroup multiple variant="default" spacing={2}>');
    expect(setAttribute(tag, "ToggleGroup", "spacing", 0)).toBe('<ToggleGroup multiple variant="outline" spacing={0}>');
    expect(setAttribute("<Dialog>", "Dialog", "disablePointerDismissal", true)).toBe("<Dialog disablePointerDismissal>");
    expect(setAttribute("<DialogContent>", "DialogContent", "showCloseButton", false)).toBe(
      "<DialogContent showCloseButton={false}>",
    );
    expect(setAttribute('<Slider defaultValue={75} locale="en-US" />', "Slider", "defaultValue", { expr: "[25, 75]" })).toBe(
      '<Slider defaultValue={[25, 75]} locale="en-US" />',
    );
  });

  test("key stays first", () => {
    expect(setAttribute("<Avatar key={person.name}>", "Avatar", "size", "lg")).toBe('<Avatar key={person.name} size="lg">');
  });

  test("null removes a prop", () => {
    expect(setAttribute('<ToggleGroup multiple variant="outline">', "ToggleGroup", "multiple", null)).toBe(
      '<ToggleGroup variant="outline">',
    );
  });

  test("on a tag split over lines, a new prop gets a line of its own", () => {
    const tag = '      <Form\n        onFormSubmit={(values) => save(values)}\n        className="flex"\n      >';
    expect(setAttribute(tag, "Form", "noValidate", true)).toBe(
      '      <Form\n        noValidate\n        onFormSubmit={(values) => save(values)}\n        className="flex"\n      >',
    );
  });

  test("touches every matching tag and only that tag, past nested JSX and arrows in props", () => {
    const source =
      '<FieldGroup><Field render={<a href="#" />} onChange={() => a > b}>x</Field><Field name="b" /></FieldGroup>';
    expect(setAttribute(source, "Field", "disabled", true)).toBe(
      '<FieldGroup><Field disabled render={<a href="#" />} onChange={() => a > b}>x</Field><Field disabled name="b" /></FieldGroup>',
    );
    expect(setAttribute(source, "Field", "disabled", true, { first: true })).toBe(
      '<FieldGroup><Field disabled render={<a href="#" />} onChange={() => a > b}>x</Field><Field name="b" /></FieldGroup>',
    );
  });
});

const names = Object.keys(controlsLoaders);
const load = (name: string): Promise<ControlsDef> => controlsLoaders[name]();

describe.each(names)("the %s panel's code", (name) => {
  test("at defaults is the demo file, exactly", async () => {
    const def = await load(name);
    expect(applyControls(demo(name), def, defaults(def))).toBe(demo(name));
  });

  test("every control writes itself into the code, as valid TSX", async () => {
    const def = await load(name);
    for (const control of def.controls) {
      expect(control.code, `${name}.${control.prop} says how it lands in the code`).toBeDefined();
      for (const value of otherValues(control)) {
        const code = applyControls(demo(name), def, { ...defaults(def), [control.prop]: value });
        expect(code, `${name}.${control.prop}=${value}`).not.toBe(demo(name));
        expect(syntaxErrors(code), `${name}.${control.prop}=${value}`).toEqual([]);
      }
    }
  });

  test("every control's elements are in the demo", async () => {
    const def = await load(name);
    for (const control of def.controls) {
      if (typeof control.code === "function") continue;
      for (const edit of control.code ?? []) {
        for (const tag of [edit.tag].flat()) expect(demo(name), `${name}.${control.prop} <${tag}`).toMatch(new RegExp(`<${tag}[\\s/>]`));
      }
    }
  });

  test("all choices changed at once is still valid TSX", async () => {
    const def = await load(name);
    const values = Object.fromEntries(def.controls.map((control) => [control.prop, otherValues(control).at(-1)!]));
    expect(syntaxErrors(applyControls(demo(name), def, values))).toEqual([]);
  });
});

test("the choices land where the preview puts them", async () => {
  const code = async (name: string, values: Record<string, ControlValue>) => {
    const def = await load(name);
    return applyControls(demo(name), def, { ...defaults(def), ...values });
  };
  expect(await code("button", { variant: "outline", size: "sm" })).toContain('<Button variant="outline" size="sm">');
  expect(await code("dialog", { dismissible: false })).toMatch(/<Dialog disablePointerDismissal[\s>]/);
  expect(await code("dialog", { showCloseButton: false })).toMatch(/<DialogContent[^>]*showCloseButton=\{false\}/);
  expect(await code("toggle-group", { spacing: 0, multiple: false })).toMatch(/<ToggleGroup spacing=\{0\} variant="outline"/);
  expect(await code("input", { invalid: true })).toMatch(/<Input[^>]*aria-invalid/);
  expect((await code("avatar", { size: "lg" })).match(/<Avatar (key=\{[^}]+\} )?size="lg"/g)).toHaveLength(3);
  expect((await code("item", { size: "sm" })).match(/<Item size="sm"/g)).toHaveLength(1);

  // A tall ratio narrows the frame, in the code as in the preview, so it stays about as tall as the rest.
  const tall = await code("aspect-ratio", { ratio: "9 / 16" });
  expect(tall).toContain("<AspectRatio ratio={9 / 16}");
  expect(tall).toContain('<div className="w-full max-w-48">');

  // Switching the calendar to range reshapes the selection, not just the mode prop.
  const dates = await code("calendar", { mode: "range", caption: "dropdown", months: "2", weekNumbers: true });
  expect(dates).toContain('import type { DateRange } from "react-day-picker";');
  expect(dates).toContain("useState<DateRange | undefined>({");
  expect(dates).toMatch(/<Calendar\s[^>]*mode="range"[^>]*selected=\{range\}[^>]*onSelect=\{setRange\}/);
  expect(dates).toMatch(/captionLayout="dropdown"/);
  expect(dates).toMatch(/numberOfMonths=\{2\}/);
  expect(dates).toMatch(/showWeekNumber[\s/>]/);
  expect(dates).not.toContain("setDate");

  const range = await code("slider", { kind: "range" });
  expect(range).toContain("defaultValue={[25, 75]}");
  expect(range).toContain('thumbLabels={["Minimum volume", "Maximum volume"]}');

  const otp = await code("input-otp", { length: 4 });
  expect(otp).toContain("<InputOTP length={4}>");
  expect(otp.match(/<InputOTPSlot index=\{\d\} \/>/g)).toHaveLength(4);
  expect(otp).toContain("Enter the 4-digit code");

  const horizontal = await code("field", { orientation: "horizontal" });
  expect(horizontal).toContain('<Field name="name" orientation="horizontal">');
  expect(horizontal).toContain("<FieldContent>");
  expect(horizontal).toMatch(/import \{[^}]*FieldContent[^}]*\} from "@\/registry\/perception\/ui\/field"/);
});
