import { expect, test } from "vitest";
import { morphOrigin, type MorphTrigger } from "./morph";

const viewport = { width: 962, height: 817 };
const trigger = (over: Partial<MorphTrigger> = {}): MorphTrigger => ({
  // A 110×40 button centred at (882, 108).
  rect: { left: 827, top: 88, width: 110, height: 40 },
  radius: "10px",
  background: "rgb(188, 246, 16)",
  connected: true,
  ...over,
});

test("morphOrigin speaks the morph variables", () => {
  const origin = morphOrigin(
    trigger({ rect: { left: 10, top: 20, width: 100, height: 40 } }),
    { width: 1000, height: 800 },
  );
  expect(origin).toEqual({
    "--morph-x": "-440px",
    "--morph-y": "-360px",
    "--morph-w": "100px",
    "--morph-h": "40px",
    "--morph-radius": "10px",
    "--morph-from": "rgb(188, 246, 16)",
  });
});

test("a zero-size trigger has nothing to grow from", () => {
  expect(morphOrigin(trigger({ rect: { left: 40, top: 40, width: 0, height: 0 } }), viewport)).toBeNull();
});

test("morphOrigin starts a transparent trigger in the accent color", () => {
  expect(morphOrigin(trigger({ background: "rgba(0, 0, 0, 0)" }), viewport)?.["--morph-from"]).toBe(
    "var(--accent)",
  );
  expect(morphOrigin(trigger({ background: "transparent" }), viewport)?.["--morph-from"]).toBe(
    "var(--accent)",
  );
});

test("morphOrigin falls back when there is no trigger or it has left the page", () => {
  expect(morphOrigin(null, viewport)).toBeNull();
  expect(morphOrigin(trigger({ connected: false }), viewport)).toBeNull();
});
