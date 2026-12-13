import { readFileSync } from "node:fs";
import { renderToStaticMarkup } from "react-dom/server";
import { expect, test } from "vitest";
import NumberFieldCurrency from "@/registry/perception/examples/number-field-currency";

const source = readFileSync("src/registry/perception/ui/number-field.tsx", "utf8");

test("the group looks like an Input with steppers at each end", () => {
  for (const name of [
    "h-8",
    "rounded-lg",
    "border-input",
    "bg-transparent",
    "pointer-coarse:h-11",
    "hover:border-foreground/25",
    "outline-ring",
    "data-invalid:border-destructive",
    "tabular-nums",
    "text-[length:var(--field-text,1rem)]",
    "pointer-fine:[--field-text:0.875rem]",
  ]) {
    expect(source, name).toContain(name);
  }
  expect(source).toMatch(/aria-label="Decrease"/);
  expect(source).toMatch(/aria-label="Increase"/);
});

test("steppers are 44px on touch", () => {
  expect(source).toMatch(/const stepper = cn\([^)]*pointer-coarse:w-11/);
});

test("the currency example shows $12.50 on the server", () => {
  const html = renderToStaticMarkup(<NumberFieldCurrency />);
  expect(html).toMatch(/value="\$12\.50"/);
});

test("no site-only tokens", () => {
  expect(source).not.toMatch(/primary-hover|\bbrand\b|\bsubtle\b/);
});
