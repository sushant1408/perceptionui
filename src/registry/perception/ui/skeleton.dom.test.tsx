// @vitest-environment happy-dom
import { act, createRef } from "react";
import { createRoot } from "react-dom/client";
import { afterEach, expect, test } from "vitest";
import { Skeleton, SkeletonGroup } from "./skeleton";

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

afterEach(() => {
  document.body.innerHTML = "";
});

async function mount(node: React.ReactNode) {
  const host = document.body.appendChild(document.createElement("div"));
  const root = createRoot(host);
  await act(async () => root.render(node));
  return {
    host,
    rerender: (next: React.ReactNode) => act(async () => root.render(next)),
    bones: () => [...host.querySelectorAll<HTMLElement>("[data-slot=skeleton]")],
  };
}

const index = (el: HTMLElement) => el.style.getPropertyValue("--skeleton-index");

test("a group sets the variant of the skeletons inside it, and a skeleton's own variant wins", async () => {
  const { bones } = await mount(
    <SkeletonGroup variant="shimmer">
      <Skeleton />
      <div>
        <Skeleton variant="pulse" />
      </div>
    </SkeletonGroup>,
  );
  expect(bones().map((b) => b.dataset.variant)).toEqual(["shimmer", "pulse"]);
});

test("a wave group numbers its skeletons in reading order, including ones added later", async () => {
  const rows = (n: number) => (
    <SkeletonGroup variant="wave">
      {Array.from({ length: n }, (_, i) => (
        <div key={i}>
          <Skeleton />
        </div>
      ))}
    </SkeletonGroup>
  );
  const { bones, rerender } = await mount(rows(3));
  expect(bones().map(index)).toEqual(["0", "1", "2"]);
  await rerender(rows(5));
  expect(bones().map(index)).toEqual(["0", "1", "2", "3", "4"]);
});

test("a pulse group writes no indexes", async () => {
  const { bones } = await mount(
    <SkeletonGroup>
      <Skeleton />
      <Skeleton />
    </SkeletonGroup>,
  );
  expect(bones().map((b) => b.dataset.variant)).toEqual(["pulse", "pulse"]);
  expect(bones().map(index)).toEqual(["", ""]);
});

test("a ref on the group still gets its element", async () => {
  const ref = createRef<HTMLDivElement>();
  await mount(
    <SkeletonGroup ref={ref} variant="wave">
      <Skeleton />
    </SkeletonGroup>,
  );
  expect(ref.current?.dataset.slot).toBe("skeleton-group");
});

test("a group is busy and holds whatever layout its className gives it", async () => {
  const { host } = await mount(
    <SkeletonGroup className="flex gap-2">
      <Skeleton />
    </SkeletonGroup>,
  );
  const group = host.querySelector<HTMLElement>("[data-slot=skeleton-group]")!;
  expect(group.getAttribute("aria-busy")).toBe("true");
  expect(group.className).toContain("flex");
  expect(group.className).toContain("gap-2");
});
