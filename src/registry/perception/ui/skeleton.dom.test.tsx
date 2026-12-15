// @vitest-environment happy-dom
import { act, createRef, useState } from "react";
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

test("rows a child component adds on its own are numbered too", async () => {
  let add: () => void = () => {};
  function Feed() {
    const [rows, setRows] = useState(2);
    add = () => setRows((n) => n + 2);
    return Array.from({ length: rows }, (_, i) => <Skeleton key={i} />);
  }
  const { bones } = await mount(
    <SkeletonGroup variant="wave">
      <Feed />
    </SkeletonGroup>,
  );
  expect(bones().map(index)).toEqual(["0", "1"]);
  await act(async () => add());
  await act(async () => {});
  expect(bones().map(index)).toEqual(["0", "1", "2", "3"]);
});

test("a group inside a wave group keeps wave and continues the numbering, even when only it re-renders", async () => {
  let add: () => void = () => {};
  function Inner() {
    const [rows, setRows] = useState(1);
    add = () => setRows((n) => n + 1);
    return (
      <SkeletonGroup className="grid gap-2">
        {Array.from({ length: rows }, (_, i) => <Skeleton key={i} />)}
      </SkeletonGroup>
    );
  }
  const { bones } = await mount(
    <SkeletonGroup variant="wave">
      <Skeleton />
      <Inner />
      <Skeleton />
    </SkeletonGroup>,
  );
  expect(bones().map((b) => b.dataset.variant)).toEqual(["wave", "wave", "wave"]);
  expect(bones().map(index)).toEqual(["0", "1", "2"]);
  await act(async () => add());
  await act(async () => {});
  expect(bones().map(index)).toEqual(["0", "1", "2", "3"]);
});

test("a callback ref on the group is called once, and its cleanup runs on unmount", async () => {
  const calls: (string | null)[] = [];
  let cleaned = 0;
  const ref = (node: HTMLDivElement | null) => {
    calls.push(node ? node.dataset.slot! : null);
    return () => {
      cleaned++;
    };
  };
  function Page({ n }: { n: number }) {
    return (
      <SkeletonGroup ref={ref} variant="wave">
        {Array.from({ length: n }, (_, i) => <Skeleton key={i} />)}
      </SkeletonGroup>
    );
  }
  const { rerender } = await mount(<Page n={1} />);
  await rerender(<Page n={3} />);
  expect(calls).toEqual(["skeleton-group"]);
  await rerender(<div />);
  expect(cleaned).toBe(1);
});
