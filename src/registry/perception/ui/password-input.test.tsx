import { readFileSync } from "node:fs";
import { renderToStaticMarkup } from "react-dom/server";
import { expect, test } from "vitest";
import { PasswordInput } from "./password-input";

const tag = (html: string, pattern: RegExp) => html.match(pattern)?.[0] ?? "";
const input = (html: string) => tag(html, /<input[^>]*>/);
const button = (html: string) => tag(html, /<button[^>]*>/);

test("it is a password field that browsers fill as the current password", () => {
  const html = renderToStaticMarkup(<PasswordInput />);
  expect(input(html)).toContain('type="password"');
  expect(input(html)).toMatch(/autoComplete="current-password"/i);
});

test("the button names its action and its state", () => {
  const html = renderToStaticMarkup(<PasswordInput id="pw" />);
  const b = button(html);
  expect(b).toContain('aria-label="Show password"');
  expect(b).toContain('aria-pressed="false"');
  expect(b).toContain('aria-controls="pw"');
  expect(b).toContain('type="button"');
  expect(html).toContain("lucide-eye");
});

test("the button points at the input even without an id", () => {
  const html = renderToStaticMarkup(<PasswordInput />);
  const id = input(html).match(/id="([^"]+)"/)?.[1];
  expect(id).toBeTruthy();
  expect(button(html)).toContain(`aria-controls="${id}"`);
});

test("labels are configurable", () => {
  const html = renderToStaticMarkup(<PasswordInput showLabel="Mostrar" hideLabel="Ocultar" />);
  expect(button(html)).toContain('aria-label="Mostrar"');
});

test("toggle={false} leaves a plain field", () => {
  const html = renderToStaticMarkup(<PasswordInput toggle={false} />);
  expect(html).not.toContain("<button");
  expect(input(html)).toContain('type="password"');
});

test("disabled disables the button too", () => {
  const html = renderToStaticMarkup(<PasswordInput disabled />);
  expect(input(html)).toContain("disabled");
  expect(button(html)).toMatch(/disabled/);
});

test("aria-invalid reaches the input", () => {
  expect(input(renderToStaticMarkup(<PasswordInput aria-invalid />))).toContain('aria-invalid="true"');
});

test("the button is 44px on touch", () => {
  expect(button(renderToStaticMarkup(<PasswordInput />))).toContain("pointer-coarse:before:h-11");
});

test("no site-only tokens", () => {
  expect(readFileSync("src/registry/perception/ui/password-input.tsx", "utf8")).not.toMatch(/primary-hover|\bbrand\b|\bsubtle\b/);
});
