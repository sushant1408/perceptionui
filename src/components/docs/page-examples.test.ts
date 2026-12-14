import { expect, test } from "vitest";
import { examplesForPage } from "./page-examples";

const names = ["button-demo", "button-sizes", "button-group-demo", "button-group-nested", "field-demo", "field-select", "dialog-demo"];

test("a component page owns the examples named after it, not a longer component's", () => {
  expect(examplesForPage("/docs/components/button", names)).toEqual(["button-demo", "button-sizes"]);
  expect(examplesForPage("/docs/components/button-group", names)).toEqual(["button-group-demo", "button-group-nested"]);
  expect(examplesForPage("/docs/components/field?x=1#select", names)).toEqual(["field-demo", "field-select"]);
});

test("pages that aren't component pages have no examples to preload", () => {
  expect(examplesForPage("/docs/installation", names)).toEqual([]);
  expect(examplesForPage("/", names)).toEqual([]);
});
