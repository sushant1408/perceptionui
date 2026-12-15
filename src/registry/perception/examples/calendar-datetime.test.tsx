import { renderToStaticMarkup } from "react-dom/server";
import { expect, test } from "vitest";
import CalendarDatetime from "./calendar-datetime";

const classes = (tag: string) => tag.match(/class="([^"]*)"/)?.[1].split(" ") ?? [];

test("the start and end times split the footer evenly, each filling its half", () => {
  const html = renderToStaticMarkup(<CalendarDatetime />);
  const group = html.match(/<div[^>]*data-slot="field-group"[^>]*>/)?.[0] ?? "";
  expect(classes(group)).toEqual(expect.arrayContaining(["grid", "w-full", "grid-cols-2"]));
  const inputs = html.match(/<input[^>]*type="time"[^>]*>/g) ?? [];
  expect(inputs).toHaveLength(2);
  for (const input of inputs) expect(classes(input)).toContain("w-full");
});
