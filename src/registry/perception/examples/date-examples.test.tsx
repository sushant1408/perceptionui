import { readdirSync } from "node:fs";
import { renderToString } from "react-dom/server";
import { expect, test } from "vitest";

// Next.js won't prerender a page whose server render reads the current time, so every date example
// must render without it. (TZDate reads it whenever one is made.)
const examples = readdirSync("src/registry/perception/examples")
  .filter((file) => /^(calendar|date-picker)-[a-z-]+\.tsx$/.test(file))
  .map((file) => file.replace(/\.tsx$/, ""));

test.each(examples)("%s renders on the server without reading the clock", async (name) => {
  const Example = (await import(`./${name}.tsx`)).default;
  const RealDate = Date;
  class NoClock extends RealDate {
    constructor(...args: ConstructorParameters<typeof Date> | []) {
      if (args.length === 0) throw new Error(`${name} read the clock on the server`);
      super(...(args as ConstructorParameters<typeof Date>));
    }
    static now(): number {
      throw new Error(`${name} read the clock on the server`);
    }
  }
  globalThis.Date = NoClock as DateConstructor;
  try {
    expect(() => renderToString(<Example />)).not.toThrow();
  } finally {
    globalThis.Date = RealDate;
  }
});
