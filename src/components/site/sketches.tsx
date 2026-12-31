// A small grayscale drawing of every component and utility, built from plain shapes, for the gallery
// cards. Colors come from the card's --sk-* variables (globals.css): --sk-0 light lines, --sk-1
// panels, --sk-2 bars, --sk-3 the darkest marks. `hl` parts turn the accent while the card is
// pointed at or focused. A test checks every component and utility has one.

import {
  AlignCenter,
  AlignLeft,
  AlignRight,
  Bold,
  Check,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ChevronUp,
  ChevronsUpDown,
  CircleCheck,
  Command,
  Eye,
  Folder,
  FolderOpen,
  GripVertical,
  ImageIcon,
  Minus,
  Monitor,
  Moon,
  MousePointer2,
  Pencil,
  Plus,
  Search,
  Star,
  Sun,
  Underline,
  X,
} from "lucide-react";
import type { ReactNode } from "react";

const hl = "transition-colors duration-200 ease-out group-hover/card:!bg-primary group-has-[:focus-visible]/card:!bg-primary";
const hlText = "transition-colors duration-200 ease-out group-hover/card:!text-primary group-has-[:focus-visible]/card:!text-primary";
const bar = (w: string, tone = "bg-(--sk-2)", h = "h-1.5") => <div className={`${h} ${w} rounded-full ${tone}`} />;
const panel = "rounded-md bg-(--sk-1)";
/** The composed sketch's average line: its height at each bar, in px from the top. */
const average = [36, 26, 28, 30, 24];
const icon = "size-3 text-(--sk-3)";

function Rows({ n, children }: { n: number; children: (i: number) => ReactNode }) {
  return <>{Array.from({ length: n }, (_, i) => children(i))}</>;
}

export const SKETCHES: Record<string, () => ReactNode> = {
  accordion: () => (
    <div className={`${panel} w-44 overflow-hidden`}>
      <div className="flex items-center gap-2 px-3 py-2">
        {bar("flex-1")}
        <ChevronUp className={icon} />
      </div>
      <div className="flex flex-col gap-1.5 px-3 pb-2.5">
        {bar("w-full", `bg-(--sk-0) ${hl}`, "h-1")}
        {bar("w-4/5", "bg-(--sk-0)", "h-1")}
      </div>
      <div className="flex items-center gap-2 border-t border-(--sk-2)/40 px-3 py-2">
        {bar("flex-1")}
        <ChevronDown className={icon} />
      </div>
    </div>
  ),
  alert: () => (
    <div className={`${panel} flex w-48 items-start gap-2.5 p-3`}>
      <div className={`mt-0.5 size-3.5 shrink-0 rounded-full bg-(--sk-3) ${hl}`} />
      <div className="flex flex-1 flex-col gap-1.5">
        {bar("w-1/2", "bg-(--sk-3)")}
        {bar("w-full", "bg-(--sk-0)", "h-1")}
        {bar("w-3/4", "bg-(--sk-0)", "h-1")}
      </div>
    </div>
  ),
  "alert-dialog": () => (
    <div className="relative flex h-24 w-40 items-center justify-center rounded-md bg-(--sk-1)/60">
      <div className={`${panel} flex w-28 flex-col gap-1.5 p-2.5 shadow-sm`}>
        {bar("w-2/3", "bg-(--sk-3)")}
        {bar("w-full", "bg-(--sk-0)", "h-1")}
        <div className="mt-1 flex justify-end gap-1">
          <div className="h-3 w-7 rounded-sm bg-(--sk-0)" />
          <div className={`h-3 w-7 rounded-sm bg-(--sk-3) ${hl}`} />
        </div>
      </div>
    </div>
  ),
  "aspect-ratio": () => (
    <div className={`${panel} relative flex h-20 w-36 items-center justify-center`}>
      <ImageIcon className="size-5 text-(--sk-0)" strokeWidth={1.5} />
      <span className={`absolute right-1.5 bottom-1 font-mono text-[9px] text-(--sk-3) ${hlText}`}>16:9</span>
    </div>
  ),
  autocomplete: () => (
    <div className="flex w-40 flex-col gap-1">
      <div className={`${panel} flex items-center gap-2 px-2.5 py-2`}>
        <Search className={icon} />
        {bar("w-12", "bg-(--sk-3)", "h-1")}
      </div>
      <div className={`${panel} flex flex-col gap-1 p-1`}>
        <Rows n={3}>
          {(i) => (
            <div key={i} className={`flex items-center rounded-sm px-2 py-1.5 ${i === 0 ? `bg-(--sk-2) ${hl}` : ""}`}>
              {bar(["w-16", "w-20", "w-12"][i], "bg-(--sk-0)", "h-1")}
            </div>
          )}
        </Rows>
      </div>
    </div>
  ),
  avatar: () => (
    <div className="flex -space-x-3">
      <Rows n={3}>
        {(i) => (
          <div
            key={i}
            className={`size-11 rounded-full border-2 border-(--sk-stage) ${["bg-(--sk-1)", "bg-(--sk-2)", `bg-(--sk-3) ${hl}`][i]}`}
          />
        )}
      </Rows>
    </div>
  ),
  badge: () => (
    <div className="flex gap-1.5">
      <div className={`flex h-5 items-center rounded-full bg-(--sk-3) px-2.5 ${hl}`}>{bar("w-7", "bg-(--sk-0)", "h-1")}</div>
      <div className="flex h-5 items-center rounded-full bg-(--sk-1) px-2.5">{bar("w-9", "bg-(--sk-0)", "h-1")}</div>
      <div className="flex h-5 items-center rounded-full border border-(--sk-2) px-2.5">{bar("w-6", "bg-(--sk-2)", "h-1")}</div>
    </div>
  ),
  breadcrumb: () => (
    <div className="flex items-center gap-1.5">
      {bar("w-10")}
      <ChevronRight className={icon} />
      {bar("w-12")}
      <ChevronRight className={icon} />
      {bar("w-14", `bg-(--sk-3) ${hl}`)}
    </div>
  ),
  button: () => (
    <div className={`flex h-9 w-28 items-center justify-center rounded-md bg-(--sk-3) ${hl}`}>{bar("w-12", "bg-(--sk-0)")}</div>
  ),
  "button-group": () => (
    <div className="flex">
      <Rows n={3}>
        {(i) => (
          <div
            key={i}
            className={`flex h-8 w-12 items-center justify-center border border-(--sk-2) ${i === 0 ? "rounded-l-md" : "-ml-px"} ${
              i === 2 ? "rounded-r-md" : ""
            } ${i === 1 ? `bg-(--sk-1) ${hl}` : ""}`}
          >
            {bar("w-6", "bg-(--sk-2)", "h-1")}
          </div>
        )}
      </Rows>
    </div>
  ),
  calendar: () => (
    <div className={`${panel} flex w-36 flex-col gap-1.5 p-2.5`}>
      <div className="flex items-center justify-between">
        <ChevronLeft className={icon} />
        {bar("w-12", "bg-(--sk-3)", "h-1")}
        <ChevronRight className={icon} />
      </div>
      <div className="grid grid-cols-7 gap-1">
        <Rows n={28}>
          {(i) => <div key={i} className={`aspect-square rounded-[2px] ${i === 16 ? `bg-(--sk-3) ${hl}` : "bg-(--sk-0)/70"}`} />}
        </Rows>
      </div>
    </div>
  ),
  card: () => (
    <div className={`${panel} flex w-36 flex-col gap-1.5 p-3`}>
      {bar("w-1/2", "bg-(--sk-3)")}
      {bar("w-full", "bg-(--sk-0)", "h-1")}
      {bar("w-4/5", "bg-(--sk-0)", "h-1")}
      <div className={`mt-1.5 h-4 w-12 self-end rounded-sm bg-(--sk-3) ${hl}`} />
    </div>
  ),
  carousel: () => (
    <div className="flex flex-col items-center gap-2">
      <div className="flex items-center gap-2">
        <div className="h-14 w-6 rounded-r-md bg-(--sk-1)/60" />
        <div className={`h-16 w-24 rounded-md bg-(--sk-1) ${hl}`} />
        <div className="h-14 w-6 rounded-l-md bg-(--sk-1)/60" />
      </div>
      <div className="flex gap-1">
        <Rows n={4}>{(i) => <div key={i} className={`size-1.5 rounded-full ${i === 1 ? "bg-(--sk-3)" : "bg-(--sk-1)"}`} />}</Rows>
      </div>
    </div>
  ),
  "chart-area": () => (
    <div className={`${panel} flex w-40 flex-col gap-2 p-3`}>
      {bar("w-1/2", "bg-(--sk-3)", "h-1")}
      <div className="relative h-16 border-b border-(--sk-0)">
        <div
          className="absolute inset-0 bg-(--sk-2)"
          style={{ clipPath: "polygon(0 55%, 20% 30%, 40% 42%, 60% 12%, 80% 24%, 100% 4%, 100% 100%, 0 100%)" }}
        />
        <div
          className={`absolute inset-0 bg-(--sk-3) ${hl}`}
          style={{ clipPath: "polygon(0 80%, 20% 66%, 40% 72%, 60% 50%, 80% 60%, 100% 42%, 100% 100%, 0 100%)" }}
        />
      </div>
    </div>
  ),
  "chart-bar": () => (
    <div className={`${panel} flex w-40 flex-col gap-2 p-3`}>
      {bar("w-1/2", "bg-(--sk-3)", "h-1")}
      <div className="flex h-16 items-end gap-2 border-b border-(--sk-0) pb-px">
        {[
          [60, 35],
          [85, 55],
          [70, 45],
          [100, 65],
        ].map(([one, two], i) => (
          <div key={i} className="flex h-full flex-1 items-end gap-0.5">
            <div style={{ height: `${one}%` }} className={`flex-1 rounded-t-[2px] ${i === 3 ? `bg-(--sk-3) ${hl}` : "bg-(--sk-2)"}`} />
            <div style={{ height: `${two}%` }} className="flex-1 rounded-t-[2px] bg-(--sk-1) ring-1 ring-(--sk-2) ring-inset" />
          </div>
        ))}
      </div>
    </div>
  ),
  "chart-composed": () => (
    <div className={`${panel} flex w-40 flex-col gap-2 p-3`}>
      {bar("w-1/2", "bg-(--sk-3)", "h-1")}
      {/* 136 x 64: bars, with the running average as a line of rotated segments over them. */}
      <div className="relative flex h-16 w-34 items-end gap-2 border-b border-(--sk-0) pb-px">
        {[45, 80, 60, 50, 70].map((height, i) => (
          <div key={i} style={{ height: `${height}%` }} className="flex-1 rounded-t-[2px] bg-(--sk-2)" />
        ))}
        {average.slice(1).map((y, i) => {
          const x0 = 11 + i * 28.5;
          const dy = y - average[i];
          return (
            <div
              key={i}
              className={`absolute h-0.5 origin-left rounded-full bg-(--sk-3) ${hl}`}
              // Fixed precision, so the server and the browser write the same style.
              style={{ left: `${x0.toFixed(1)}px`, top: `${average[i]}px`, width: `${Math.hypot(28.5, dy).toFixed(2)}px`, transform: `rotate(${Math.atan2(dy, 28.5).toFixed(4)}rad)` }}
            />
          );
        })}
      </div>
    </div>
  ),
  "chart-funnel": () => (
    <div className={`${panel} flex w-40 flex-col items-center gap-1 p-3`}>
      {/* Steps that narrow, each a trapezoid from clip-path; the second is the picked one. */}
      {[
        { width: "w-full", inset: 10 },
        { width: "w-4/5", inset: 12 },
        { width: "w-3/5", inset: 15 },
        { width: "w-2/5", inset: 18 },
      ].map((step, i) => (
        <div
          key={i}
          className={`h-3.5 ${step.width} ${i === 1 ? `bg-(--sk-3) ${hl}` : "bg-(--sk-2)"}`}
          style={{ clipPath: `polygon(0 0, 100% 0, ${100 - step.inset}% 100%, ${step.inset}% 100%)` }}
        />
      ))}
    </div>
  ),
  "chart-line": () => (
    <div className={`${panel} flex w-40 flex-col gap-2 p-3`}>
      {bar("w-1/2", "bg-(--sk-3)", "h-1")}
      {/* 136 x 64: each line is a run of thin rotated bars between its points. */}
      <div className="relative h-16 w-34 border-b border-(--sk-0)">
        {[
          [44, 30, 36, 18, 24, 8],
          [56, 50, 53, 42, 46, 36],
        ].map((line, l) =>
          line.slice(1).map((y, i) => {
            const x0 = i * 27.2;
            const dy = y - line[i];
            return (
              <div
                key={`${l}-${i}`}
                className={`absolute h-0.5 origin-left rounded-full ${l === 0 ? `bg-(--sk-3) ${hl}` : "bg-(--sk-2)"}`}
                // Fixed precision, so the server and the browser write the same style.
                style={{ left: `${x0.toFixed(1)}px`, top: `${line[i]}px`, width: `${Math.hypot(27.2, dy).toFixed(2)}px`, transform: `rotate(${Math.atan2(dy, 27.2).toFixed(4)}rad)` }}
              />
            );
          }),
        )}
      </div>
    </div>
  ),
  "chart-pie": () => (
    <div className={`${panel} flex w-40 items-center gap-3 p-3`}>
      {/* A donut from gradients: the gray ring, then the picked slice on top. */}
      <div className="relative size-16 shrink-0">
        <div
          className="absolute inset-0 rounded-full"
          style={{
            background: "conic-gradient(var(--sk-2) 0 38%, var(--sk-1) 0 70%, var(--sk-2) 0 100%)",
            mask: "radial-gradient(closest-side, transparent 65%, #000 66%)",
          }}
        />
        <div
          className={`absolute inset-0 rounded-full bg-(--sk-3) ${hl}`}
          style={{
            mask: "radial-gradient(closest-side, transparent 65%, #000 66%), conic-gradient(from 252deg, #000 0 30%, transparent 0)",
            maskComposite: "intersect",
          }}
        />
      </div>
      <div className="flex flex-1 flex-col gap-1.5">
        {bar("w-full", "bg-(--sk-3)", "h-1")}
        {bar("w-3/4", "bg-(--sk-2)", "h-1")}
        {bar("w-1/2", "bg-(--sk-2)", "h-1")}
      </div>
    </div>
  ),
  "chart-radar": () => (
    <div className={`${panel} flex w-40 items-center justify-center p-3`}>
      {/* A hexagon grid with a smaller shape inside, both from clip-path. */}
      <div className="relative size-20">
        <div
          className="absolute inset-0 bg-(--sk-0)"
          style={{ clipPath: "polygon(50% 0, 93% 25%, 93% 75%, 50% 100%, 7% 75%, 7% 25%)" }}
        />
        <div
          className="absolute inset-0 bg-(--sk-1)"
          style={{ clipPath: "polygon(50% 2%, 91% 26%, 91% 74%, 50% 98%, 9% 74%, 9% 26%)" }}
        />
        <div
          className={`absolute inset-0 bg-(--sk-3) ${hl}`}
          style={{ clipPath: "polygon(50% 14%, 84% 30%, 74% 64%, 50% 80%, 22% 66%, 30% 34%)" }}
        />
      </div>
    </div>
  ),
  "chart-radial": () => (
    <div className={`${panel} flex w-40 items-center justify-center p-3`}>
      {/* Three rings from conic gradients, each cut to a band; the outer one is the picked series. */}
      <div className="relative size-20">
        {/* Each band is 7px wide whatever the ring's size, so `cut` is where it starts, as a share of the radius.
            The faint track behind each one shows the part of the goal not reached. */}
        {[
          { inset: "inset-0", cut: 82.5, share: 82, tone: `bg-(--sk-3) ${hl}` },
          { inset: "inset-2.5", cut: 76.5, share: 64, tone: "bg-(--sk-2)" },
          { inset: "inset-5", cut: 65, share: 46, tone: "bg-(--sk-2)" },
        ].map((ring) => (
          <div key={ring.inset} className={`absolute ${ring.inset} rounded-full`}>
            <div
              className="absolute inset-0 rounded-full bg-(--sk-2)/40"
              style={{ mask: `radial-gradient(closest-side, transparent ${ring.cut}%, #000 ${ring.cut + 1}%)` }}
            />
            <div
              className={`absolute inset-0 rounded-full ${ring.tone}`}
              style={{
                mask: `radial-gradient(closest-side, transparent ${ring.cut}%, #000 ${ring.cut + 1}%), conic-gradient(#000 0 ${ring.share}%, transparent 0)`,
                maskComposite: "intersect",
              }}
            />
          </div>
        ))}
      </div>
    </div>
  ),
  "chart-scatter": () => (
    <div className={`${panel} flex w-40 flex-col gap-2 p-3`}>
      {bar("w-1/2", "bg-(--sk-3)", "h-1")}
      {/* 136 x 64: points rising left to right, a few off the trend; the last one is picked. */}
      <div className="relative h-16 w-34 border-b border-l border-(--sk-0)">
        {[
          [8, 48],
          [20, 44],
          [30, 36],
          [44, 38],
          [52, 28],
          [66, 24],
          [76, 30],
          [88, 16],
          [100, 12],
          [40, 14],
          [112, 6],
        ].map(([x, y], i, all) => (
          <div
            key={i}
            className={`absolute size-2 rounded-full ${i === all.length - 1 ? `bg-(--sk-3) ${hl}` : "bg-(--sk-2)"}`}
            style={{ left: `${x}px`, top: `${y}px` }}
          />
        ))}
      </div>
    </div>
  ),
  checkbox: () => (
    <div className="flex flex-col gap-2.5">
      <div className="flex items-center gap-2">
        <div className={`flex size-4 items-center justify-center rounded-[4px] bg-(--sk-3) ${hl}`}>
          <Check className="size-3 text-(--sk-stage)" strokeWidth={3} />
        </div>
        {bar("w-20")}
      </div>
      <div className="flex items-center gap-2">
        <div className="size-4 rounded-[4px] border-[1.5px] border-(--sk-2)" />
        {bar("w-16")}
      </div>
    </div>
  ),
  "code-block": () => (
    <div className="flex w-44 flex-col gap-1.5 rounded-md bg-(--sk-3) p-3">
      {bar("w-2/3", `bg-(--sk-1) ${hl}`, "h-1")}
      {bar("ml-3 w-1/2", "bg-(--sk-2)", "h-1")}
      {bar("ml-3 w-3/4", "bg-(--sk-2)", "h-1")}
      {bar("w-1/4", "bg-(--sk-1)", "h-1")}
    </div>
  ),
  collapsible: () => (
    <div className="flex w-40 flex-col gap-1.5">
      <div className="flex items-center justify-between px-1">
        {bar("w-24", "bg-(--sk-3)")}
        <ChevronsUpDown className={icon} />
      </div>
      <Rows n={2}>
        {(i) => (
          <div key={i} className={`${panel} flex items-center px-2.5 py-2 ${i === 1 ? hl : ""}`}>
            {bar(i ? "w-16" : "w-20", "bg-(--sk-0)", "h-1")}
          </div>
        )}
      </Rows>
    </div>
  ),
  "color-picker": () => (
    <div className={`${panel} flex w-32 flex-col gap-2 p-2`}>
      <div className="relative h-16 rounded-sm bg-[linear-gradient(to_bottom,transparent,var(--sk-3)),linear-gradient(to_right,var(--sk-0),var(--sk-2))]">
        <div className={`absolute top-3 right-6 size-2.5 rounded-full border-2 border-(--sk-0) bg-(--sk-2) ${hl}`} />
      </div>
      <div className="relative h-2 rounded-full bg-[linear-gradient(to_right,var(--sk-0),var(--sk-3))]">
        <div className="absolute -top-0.5 left-1/3 size-3 rounded-full border-2 border-(--sk-0) bg-(--sk-2)" />
      </div>
    </div>
  ),
  combobox: () => (
    <div className="flex w-40 flex-col gap-1">
      <div className={`${panel} flex items-center justify-between px-2.5 py-2`}>
        {bar("w-16", "bg-(--sk-3)", "h-1")}
        <ChevronsUpDown className={icon} />
      </div>
      <div className={`${panel} flex flex-col p-1`}>
        <Rows n={3}>
          {(i) => (
            <div key={i} className="flex items-center justify-between rounded-sm px-2 py-1.5">
              {bar(["w-14", "w-20", "w-10"][i], "bg-(--sk-0)", "h-1")}
              {i === 1 ? <Check className={`size-3 text-(--sk-3) ${hlText}`} strokeWidth={2.5} /> : null}
            </div>
          )}
        </Rows>
      </div>
    </div>
  ),
  menubar: () => (
    <div className="flex flex-col items-start gap-1">
      <div className={`${panel} flex gap-1 p-1`}>
        {["w-6", "w-5", "w-6"].map((w, i) => (
          <div key={i} className={`rounded-sm px-2 py-1 ${i === 1 ? `bg-(--sk-2) ${hl}` : ""}`}>
            {bar(w, "bg-(--sk-0)", "h-1")}
          </div>
        ))}
      </div>
      <div className={`${panel} ml-9 flex w-24 flex-col p-1 shadow-sm`}>
        <Rows n={3}>
          {(i) => (
            <div key={i} className="flex items-center justify-between rounded-sm px-2 py-1.5">
              {bar(["w-10", "w-12", "w-8"][i], "bg-(--sk-0)", "h-1")}
              {bar("w-3", "bg-(--sk-1)", "h-1")}
            </div>
          )}
        </Rows>
      </div>
    </div>
  ),
  command: () => (
    <div className={`${panel} flex w-40 flex-col overflow-hidden`}>
      <div className="flex items-center gap-1.5 border-b border-(--sk-1) px-2 py-1.5">
        <Search className="size-3 text-(--sk-3)" />
        {bar("w-14", "bg-(--sk-1)", "h-1")}
      </div>
      <div className="flex flex-col p-1">
        <Rows n={3}>
          {(i) => (
            <div key={i} className={`flex items-center justify-between rounded-sm px-2 py-1.5 ${i === 1 ? `bg-(--sk-2) ${hl}` : ""}`}>
              {bar(["w-12", "w-16", "w-10"][i], "bg-(--sk-0)", "h-1")}
              {bar("w-4", "bg-(--sk-1)", "h-1")}
            </div>
          )}
        </Rows>
      </div>
    </div>
  ),
  "context-menu": () => (
    <div className="relative h-24 w-40">
      <MousePointer2 className="absolute top-1 left-2 size-4 fill-(--sk-3) text-(--sk-3)" />
      <div className={`${panel} absolute top-5 left-5 flex w-28 flex-col p-1 shadow-sm`}>
        <Rows n={4}>
          {(i) => (
            <div key={i} className={`rounded-sm px-2 py-1.5 ${i === 1 ? `bg-(--sk-2) ${hl}` : ""}`}>
              {bar(["w-14", "w-16", "w-12", "w-10"][i], "bg-(--sk-0)", "h-1")}
            </div>
          )}
        </Rows>
      </div>
    </div>
  ),
  "copy-button": () => (
    <div className="flex items-center gap-2">
      <div className="flex h-9 items-center gap-2 rounded-md border border-(--sk-2) px-3">
        <div className="relative size-3.5">
          <div className="absolute top-0 right-0 size-2.5 rounded-[2px] border-[1.5px] border-(--sk-2)" />
          <div className="absolute bottom-0 left-0 size-2.5 rounded-[2px] border-[1.5px] border-(--sk-3) bg-(--sk-stage)" />
        </div>
        {bar("w-10", "bg-(--sk-3)", "h-1.5")}
      </div>
      <div className={`flex size-9 items-center justify-center rounded-md bg-(--sk-3) ${hl}`}>
        <Check className="size-4 text-(--sk-stage)" strokeWidth={2.5} />
      </div>
    </div>
  ),
  "date-picker": () => (
    <div className="flex w-36 flex-col gap-1">
      <div className={`${panel} flex items-center justify-between px-2.5 py-2`}>
        {bar("w-16", "bg-(--sk-3)", "h-1")}
        <div className="size-2.5 rounded-[2px] border border-(--sk-3)" />
      </div>
      <div className={`${panel} grid grid-cols-7 gap-1 p-2`}>
        <Rows n={21}>
          {(i) => <div key={i} className={`aspect-square rounded-[2px] ${i === 9 ? `bg-(--sk-3) ${hl}` : "bg-(--sk-0)/70"}`} />}
        </Rows>
      </div>
    </div>
  ),
  dialog: () => (
    <div className={`${panel} flex w-40 flex-col gap-1.5 p-3`}>
      <div className="flex items-center justify-between">
        {bar("w-1/2", "bg-(--sk-3)")}
        <X className={icon} />
      </div>
      {bar("w-full", "bg-(--sk-0)", "h-1")}
      {bar("w-2/3", "bg-(--sk-0)", "h-1")}
      <div className="mt-1.5 flex justify-end gap-1">
        <div className="h-3.5 w-9 rounded-sm bg-(--sk-0)" />
        <div className={`h-3.5 w-9 rounded-sm bg-(--sk-3) ${hl}`} />
      </div>
    </div>
  ),
  drawer: () => (
    <div className="relative h-24 w-40 overflow-hidden rounded-md bg-(--sk-1)/50">
      <div className={`absolute inset-x-0 bottom-0 flex h-14 flex-col items-center gap-1.5 rounded-t-lg bg-(--sk-1) pt-1.5`}>
        <div className={`h-1 w-6 rounded-full bg-(--sk-3) ${hl}`} />
        {bar("w-2/3", "bg-(--sk-0)", "h-1")}
        {bar("w-1/2", "bg-(--sk-0)", "h-1")}
      </div>
    </div>
  ),
  "dropdown-menu": () => (
    <div className="flex w-36 flex-col items-start gap-1">
      <div className="flex items-center gap-1.5 rounded-md border border-(--sk-2) px-2.5 py-1.5">
        {bar("w-10", "bg-(--sk-3)", "h-1")}
        <ChevronDown className={icon} />
      </div>
      <div className={`${panel} flex w-full flex-col p-1`}>
        <Rows n={3}>
          {(i) => (
            <div key={i} className={`rounded-sm px-2 py-1.5 ${i === 0 ? `bg-(--sk-2) ${hl}` : ""}`}>
              {bar(["w-16", "w-12", "w-20"][i], "bg-(--sk-0)", "h-1")}
            </div>
          )}
        </Rows>
      </div>
    </div>
  ),
  editable: () => (
    <div className="flex items-center gap-2">
      <div className="flex items-center border-b-2 border-dashed border-(--sk-2) pb-1">
        {bar("w-24", "bg-(--sk-3)")}
        <div className={`ml-0.5 h-3.5 w-0.5 bg-(--sk-3) ${hl}`} />
      </div>
      <Pencil className={icon} />
    </div>
  ),
  empty: () => (
    <div className="flex w-36 flex-col items-center gap-2 rounded-md border-2 border-dashed border-(--sk-1) py-3">
      <div className={`size-6 rounded-full bg-(--sk-1) ${hl}`} />
      {bar("w-16", "bg-(--sk-2)")}
      {bar("w-20", "bg-(--sk-1)", "h-1")}
    </div>
  ),
  field: () => (
    <div className="flex w-40 flex-col gap-1.5">
      {bar("w-12", "bg-(--sk-3)")}
      <div className={`h-7 rounded-md border border-(--sk-2) ${hl.replace("bg-primary", "border-primary")}`} />
      {bar("w-24", "bg-(--sk-1)", "h-1")}
    </div>
  ),
  highlight: () => (
    <div className="flex w-44 flex-col gap-2">
      <div className="flex items-center gap-1">
        {bar("w-10", "bg-(--sk-1)")}
        <div className={`h-2.5 w-14 rounded-sm bg-(--sk-2) ${hl}`} />
        {bar("w-12", "bg-(--sk-1)")}
      </div>
      {bar("w-full", "bg-(--sk-1)")}
      {bar("w-2/3", "bg-(--sk-1)")}
    </div>
  ),
  "hover-card": () => (
    <div className="flex flex-col items-start gap-1.5">
      <div className={`${panel} flex w-36 items-start gap-2 p-2.5 shadow-sm`}>
        <div className={`size-6 shrink-0 rounded-full bg-(--sk-3) ${hl}`} />
        <div className="flex flex-1 flex-col gap-1.5">
          {bar("w-2/3", "bg-(--sk-3)", "h-1")}
          {bar("w-full", "bg-(--sk-0)", "h-1")}
        </div>
      </div>
      <div className="ml-3 border-b border-dashed border-(--sk-3) pb-0.5">{bar("w-14", "bg-(--sk-3)", "h-1")}</div>
    </div>
  ),
  image: () => (
    <div className={`${panel} relative h-20 w-32 overflow-hidden`}>
      <div className={`absolute top-3 right-5 size-4 rounded-full bg-(--sk-0) ${hl}`} />
      <div className="absolute -bottom-2 left-2 h-12 w-16 bg-(--sk-2) [clip-path:polygon(50%_0,100%_100%,0_100%)]" />
      <div className="absolute -bottom-2 left-12 h-9 w-16 bg-(--sk-3) [clip-path:polygon(50%_0,100%_100%,0_100%)]" />
    </div>
  ),
  input: () => (
    <div className="flex h-8 w-40 items-center gap-0.5 rounded-md border border-(--sk-2) px-2.5">
      {bar("w-16", "bg-(--sk-3)", "h-1")}
      <div className={`h-3.5 w-px bg-(--sk-3) ${hl}`} />
    </div>
  ),
  "input-group": () => (
    <div className="flex h-8 w-44 items-stretch overflow-hidden rounded-md border border-(--sk-2)">
      <div className="flex items-center bg-(--sk-1)/60 px-2">
        <Search className={icon} />
      </div>
      <div className="flex flex-1 items-center px-2">{bar("w-14", "bg-(--sk-3)", "h-1")}</div>
      <div className={`m-1 flex w-10 items-center justify-center rounded-sm bg-(--sk-3) ${hl}`}>{bar("w-5", "bg-(--sk-0)", "h-1")}</div>
    </div>
  ),
  "input-otp": () => (
    <div className="flex gap-1">
      <Rows n={6}>
        {(i) => (
          <div
            key={i}
            className={`flex size-7 items-center justify-center rounded-md border ${i === 3 ? `border-(--sk-3) ${hl.replace("bg-primary", "border-primary")}` : "border-(--sk-2)"}`}
          >
            {i < 3 ? <div className="size-1.5 rounded-full bg-(--sk-3)" /> : null}
          </div>
        )}
      </Rows>
    </div>
  ),
  item: () => (
    <div className="flex w-44 flex-col gap-1.5">
      <Rows n={2}>
        {(i) => (
          <div key={i} className={`${panel} flex items-center gap-2 p-2`}>
            <div className={`size-5 shrink-0 rounded-full ${i === 0 ? `bg-(--sk-3) ${hl}` : "bg-(--sk-2)"}`} />
            <div className="flex flex-1 flex-col gap-1">
              {bar("w-2/3", "bg-(--sk-3)", "h-1")}
              {bar("w-full", "bg-(--sk-0)", "h-1")}
            </div>
            <ChevronRight className={icon} />
          </div>
        )}
      </Rows>
    </div>
  ),
  kbd: () => (
    <div className="flex gap-1.5">
      <div className={`flex size-9 items-center justify-center rounded-md border border-(--sk-2) border-b-[3px] bg-(--sk-1)/40 ${hl}`}>
        <Command className="size-4 text-(--sk-3)" />
      </div>
      <div className="flex size-9 items-center justify-center rounded-md border border-(--sk-2) border-b-[3px] bg-(--sk-1)/40 text-sm font-medium text-(--sk-3)">
        K
      </div>
    </div>
  ),
  label: () => (
    <div className="flex w-40 flex-col gap-1.5">
      <div className="flex items-center gap-1">
        {bar("w-14", `bg-(--sk-3) ${hl}`, "h-2")}
        <div className="size-1 rounded-full bg-(--sk-3)" />
      </div>
      <div className="h-7 rounded-md border border-(--sk-1)" />
    </div>
  ),
  marquee: () => (
    <div className="flex w-48 gap-2 overflow-hidden [mask-image:linear-gradient(to_right,transparent,black_20%,black_80%,transparent)]">
      <Rows n={5}>
        {(i) => <div key={i} className={`h-8 w-12 shrink-0 rounded-md ${i === 2 ? `bg-(--sk-3) ${hl}` : "bg-(--sk-1)"}`} />}
      </Rows>
    </div>
  ),
  "navigation-menu": () => (
    <div className="flex w-44 flex-col gap-1">
      <div className="flex items-center gap-3 px-1">
        {bar("w-8", `bg-(--sk-3) ${hl}`)}
        {bar("w-8")}
        {bar("w-8")}
      </div>
      <div className={`${panel} grid w-36 grid-cols-2 gap-2 p-2`}>
        <Rows n={4}>
          {(i) => (
            <div key={i} className="flex flex-col gap-1">
              {bar("w-3/4", "bg-(--sk-3)", "h-1")}
              {bar("w-full", "bg-(--sk-0)", "h-1")}
            </div>
          )}
        </Rows>
      </div>
    </div>
  ),
  "number-field": () => (
    <div className="flex h-8 items-stretch overflow-hidden rounded-md border border-(--sk-2)">
      <div className="flex w-8 items-center justify-center border-r border-(--sk-2)">
        <Minus className={icon} />
      </div>
      <div className="flex w-14 items-center justify-center font-mono text-xs text-(--sk-3) tabular-nums">24</div>
      <div className={`flex w-8 items-center justify-center border-l border-(--sk-2) bg-(--sk-1)/60 ${hl}`}>
        <Plus className={icon} />
      </div>
    </div>
  ),
  pagination: () => (
    <div className="flex items-center gap-1">
      <ChevronLeft className={icon} />
      <Rows n={4}>
        {(i) => (
          <div
            key={i}
            className={`flex size-6 items-center justify-center rounded-md text-[10px] tabular-nums ${
              i === 1 ? `bg-(--sk-3) text-(--sk-stage) ${hl}` : "text-(--sk-3)"
            }`}
          >
            {i + 1}
          </div>
        )}
      </Rows>
      <ChevronRight className={icon} />
    </div>
  ),
  "password-input": () => (
    <div className="flex h-8 w-40 items-center justify-between rounded-md border border-(--sk-2) px-2.5">
      <div className="flex gap-1">
        <Rows n={7}>{(i) => <div key={i} className="size-1.5 rounded-full bg-(--sk-3)" />}</Rows>
      </div>
      <Eye className={`size-3.5 text-(--sk-3) ${hlText}`} />
    </div>
  ),
  popover: () => (
    <div className="flex flex-col items-center gap-1.5">
      <div className={`${panel} relative flex w-32 flex-col gap-1.5 p-2.5 shadow-sm`}>
        {bar("w-1/2", "bg-(--sk-3)", "h-1")}
        {bar("w-full", "bg-(--sk-0)", "h-1")}
        <div className="absolute -bottom-1 left-1/2 size-2 -translate-x-1/2 rotate-45 bg-(--sk-1)" />
      </div>
      <div className={`flex h-6 w-16 items-center justify-center rounded-md bg-(--sk-3) ${hl}`}>{bar("w-8", "bg-(--sk-0)", "h-1")}</div>
    </div>
  ),
  progress: () => (
    <div className="flex w-44 flex-col gap-2">
      <div className="flex justify-between">
        {bar("w-14", "bg-(--sk-3)")}
        {bar("w-6")}
      </div>
      <div className="h-2 overflow-hidden rounded-full bg-(--sk-1)">
        <div className={`h-full w-3/5 rounded-full bg-(--sk-3) ${hl}`} />
      </div>
    </div>
  ),
  "radio-group": () => (
    <div className="flex flex-col gap-2.5">
      <Rows n={3}>
        {(i) => (
          <div key={i} className="flex items-center gap-2">
            <div className={`flex size-4 items-center justify-center rounded-full border-[1.5px] ${i === 1 ? "border-(--sk-3)" : "border-(--sk-2)"}`}>
              {i === 1 ? <div className={`size-2 rounded-full bg-(--sk-3) ${hl}`} /> : null}
            </div>
            {bar(["w-16", "w-20", "w-12"][i])}
          </div>
        )}
      </Rows>
    </div>
  ),
  rating: () => (
    <div className="flex gap-1">
      <Rows n={5}>
        {(i) => (
          <Star
            key={i}
            className={`size-5 ${i < 3 ? `fill-(--sk-3) text-(--sk-3) ${i < 3 ? "transition-colors duration-200 group-hover/card:fill-primary group-hover/card:text-primary" : ""}` : "text-(--sk-2)"}`}
            strokeWidth={1.5}
          />
        )}
      </Rows>
    </div>
  ),
  resizable: () => (
    <div className="flex h-20 w-44 overflow-hidden rounded-md border border-(--sk-2)">
      <div className="flex flex-1 items-center justify-center bg-(--sk-1)/50">{bar("w-8", "bg-(--sk-2)", "h-1")}</div>
      <div className="relative w-px bg-(--sk-2)">
        <div className={`absolute top-1/2 left-1/2 flex h-5 w-2.5 -translate-1/2 items-center justify-center rounded-sm bg-(--sk-2) ${hl}`}>
          <GripVertical className="size-2.5 text-(--sk-stage)" />
        </div>
      </div>
      <div className="flex w-16 items-center justify-center">{bar("w-6", "bg-(--sk-2)", "h-1")}</div>
    </div>
  ),
  "scroll-area": () => (
    <div className={`${panel} relative flex h-20 w-36 flex-col gap-2 overflow-hidden p-2.5 pr-4`}>
      <Rows n={5}>{(i) => <div key={i}>{bar(["w-full", "w-4/5", "w-full", "w-2/3", "w-full"][i], "bg-(--sk-0)", "h-1")}</div>}</Rows>
      <div className={`absolute top-2 right-1.5 h-8 w-1 rounded-full bg-(--sk-3) ${hl}`} />
    </div>
  ),
  select: () => (
    <div className="flex w-36 flex-col gap-1">
      <div className={`flex h-8 items-center justify-between rounded-md border border-(--sk-2) px-2.5 ${hl.replace("bg-primary", "border-primary")}`}>
        {bar("w-14", "bg-(--sk-3)", "h-1")}
        <ChevronsUpDown className={icon} />
      </div>
    </div>
  ),
  separator: () => (
    <div className="flex w-40 flex-col gap-2.5">
      {bar("w-1/2", "bg-(--sk-3)")}
      <div className={`h-px w-full bg-(--sk-2) ${hl}`} />
      <div className="flex h-3 items-center gap-2.5">
        {bar("w-8")}
        <div className="h-full w-px bg-(--sk-2)" />
        {bar("w-8")}
        <div className="h-full w-px bg-(--sk-2)" />
        {bar("w-8")}
      </div>
    </div>
  ),
  sheet: () => (
    <div className="relative h-24 w-40 overflow-hidden rounded-md bg-(--sk-1)/50">
      <div className="absolute inset-y-0 right-0 flex w-16 flex-col gap-1.5 bg-(--sk-1) p-2">
        <div className="flex items-center justify-between">
          {bar("w-7", `bg-(--sk-3) ${hl}`, "h-1")}
          <X className="size-2.5 text-(--sk-3)" />
        </div>
        {bar("w-full", "bg-(--sk-0)", "h-1")}
        {bar("w-2/3", "bg-(--sk-0)", "h-1")}
      </div>
    </div>
  ),
  sidebar: () => (
    <div className="flex h-24 w-44 overflow-hidden rounded-md border border-(--sk-1)">
      <div className="flex w-14 flex-col gap-1.5 bg-(--sk-1) p-2">
        <Rows n={4}>
          {(i) => <div key={i}>{bar(["w-full", "w-3/4", "w-full", "w-2/3"][i], i === 1 ? `bg-(--sk-3) ${hl}` : "bg-(--sk-0)", "h-1")}</div>}
        </Rows>
      </div>
      <div className="flex flex-1 flex-col gap-1.5 p-2.5">
        {bar("w-1/2", "bg-(--sk-2)")}
        {bar("w-full", "bg-(--sk-1)", "h-1")}
        {bar("w-4/5", "bg-(--sk-1)", "h-1")}
      </div>
    </div>
  ),
  skeleton: () => (
    <div className="flex w-40 items-center gap-2.5 motion-safe:group-hover/card:animate-pulse">
      <div className="size-9 shrink-0 rounded-full bg-(--sk-1)" />
      <div className="flex flex-1 flex-col gap-2">
        {bar("w-full", "bg-(--sk-1)", "h-2")}
        {bar("w-2/3", "bg-(--sk-1)", "h-2")}
      </div>
    </div>
  ),
  slider: () => (
    <div className="relative h-4 w-40">
      <div className="absolute top-1/2 h-1.5 w-full -translate-y-1/2 rounded-full bg-(--sk-1)" />
      {/* The fill and the thumb move together: same 300ms, same ease. The fill is clipped, not resized, so its round ends stay round. */}
      <div className="absolute top-1/2 h-1.5 w-full -translate-y-1/2 rounded-full bg-(--sk-3) [clip-path:inset(0_40%_0_0_round_9999px)] transition-[clip-path,background-color] duration-300 ease-out group-hover/card:!bg-primary group-has-[:focus-visible]/card:!bg-primary motion-safe:group-hover/card:[clip-path:inset(0_20%_0_0_round_9999px)] motion-safe:group-has-[:focus-visible]/card:[clip-path:inset(0_20%_0_0_round_9999px)]" />
      <div className="absolute top-1/2 left-3/5 size-4 -translate-1/2 rounded-full border-2 border-(--sk-3) bg-(--sk-stage) transition-[left] duration-300 ease-out motion-safe:group-hover/card:left-4/5 motion-safe:group-has-[:focus-visible]/card:left-4/5" />
    </div>
  ),
  spinner: () => (
    <div
      className={`size-10 rounded-full border-[3px] border-(--sk-1) border-t-(--sk-3) motion-safe:group-hover/card:animate-spin transition-colors duration-200 group-hover/card:border-t-primary`}
    />
  ),
  switch: () => (
    <div className="flex flex-col gap-2.5">
      <div className="flex items-center gap-2">
        <div className={`flex h-5 w-9 items-center rounded-full bg-(--sk-3) p-0.5 ${hl}`}>
          <div className="size-4 translate-x-4 rounded-full bg-(--sk-stage)" />
        </div>
        {bar("w-16")}
      </div>
      <div className="flex items-center gap-2">
        <div className="flex h-5 w-9 items-center rounded-full bg-(--sk-1) p-0.5">
          <div className="size-4 rounded-full bg-(--sk-stage) transition-transform duration-200 ease-out motion-safe:group-hover/card:translate-x-4" />
        </div>
        {bar("w-12")}
      </div>
    </div>
  ),
  table: () => (
    <div className="w-44 overflow-hidden rounded-md border border-(--sk-1)">
      <div className="grid grid-cols-3 gap-2 bg-(--sk-1) px-2.5 py-1.5">
        <Rows n={3}>{(i) => <div key={i}>{bar("w-3/4", "bg-(--sk-3)", "h-1")}</div>}</Rows>
      </div>
      <Rows n={3}>
        {(r) => (
          <div key={r} className={`grid grid-cols-3 gap-2 border-t border-(--sk-1) px-2.5 py-1.5 ${r === 1 ? `${hl.replace("!bg-primary", "!bg-primary/20")}` : ""}`}>
            <Rows n={3}>{(i) => <div key={i}>{bar(["w-full", "w-2/3", "w-1/2"][(i + r) % 3], "bg-(--sk-2)", "h-1")}</div>}</Rows>
          </div>
        )}
      </Rows>
    </div>
  ),
  tabs: () => (
    <div className="flex w-44 flex-col gap-1.5">
      <div className="flex gap-0.5 rounded-md bg-(--sk-1) p-0.5">
        <Rows n={3}>
          {(i) => (
            <div key={i} className={`flex h-5 flex-1 items-center justify-center rounded-[4px] ${i === 0 ? "bg-(--sk-stage)" : ""}`}>
              {bar("w-7", i === 0 ? `bg-(--sk-3) ${hl}` : "bg-(--sk-2)", "h-1")}
            </div>
          )}
        </Rows>
      </div>
      <div className="flex flex-col gap-1.5 rounded-md border border-(--sk-1) p-2">
        {bar("w-full", "bg-(--sk-1)", "h-1")}
        {bar("w-2/3", "bg-(--sk-1)", "h-1")}
      </div>
    </div>
  ),
  textarea: () => (
    <div className="relative flex h-20 w-40 flex-col gap-1.5 rounded-md border border-(--sk-2) p-2.5">
      {bar("w-full", "bg-(--sk-3)", "h-1")}
      {bar("w-4/5", "bg-(--sk-3)", "h-1")}
      <div className="flex items-center gap-0.5">
        {bar("w-1/3", "bg-(--sk-3)", "h-1")}
        <div className={`h-3 w-px bg-(--sk-3) ${hl}`} />
      </div>
      <div className="absolute right-1 bottom-1 size-2 border-r-2 border-b-2 border-(--sk-2)" />
    </div>
  ),
  "theme-switcher": () => (
    <div className="flex items-center gap-0.5 rounded-full bg-(--sk-1) p-1">
      <div className="flex size-8 items-center justify-center">
        <Monitor className="size-4 text-(--sk-2)" />
      </div>
      <div className={`flex size-8 items-center justify-center rounded-full bg-(--sk-3) ${hl}`}>
        <Sun className="size-4 text-(--sk-stage)" />
      </div>
      <div className="flex size-8 items-center justify-center">
        <Moon className="size-4 text-(--sk-2)" />
      </div>
    </div>
  ),
  toggle: () => (
    <div className="flex gap-1.5">
      <div className={`flex size-9 items-center justify-center rounded-md bg-(--sk-1) ${hl}`}>
        <Bold className="size-4 text-(--sk-3)" />
      </div>
      <div className="flex size-9 items-center justify-center rounded-md border border-(--sk-1)">
        <Underline className="size-4 text-(--sk-2)" />
      </div>
    </div>
  ),
  "toggle-group": () => (
    <div className="flex gap-0.5 rounded-md border border-(--sk-1) p-0.5">
      {[AlignLeft, AlignCenter, AlignRight].map((Icon, i) => (
        <div key={i} className={`flex size-8 items-center justify-center rounded-[4px] ${i === 1 ? `bg-(--sk-1) ${hl}` : ""}`}>
          <Icon className="size-4 text-(--sk-3)" />
        </div>
      ))}
    </div>
  ),
  toast: () => (
    <div className="relative h-16 w-40">
      <div className={`${panel} absolute inset-x-3 top-0 h-10 opacity-60`} />
      <div className={`${panel} absolute inset-x-0 top-3 flex items-center gap-2 px-2.5 py-2`}>
        <CircleCheck className="size-3.5 shrink-0 text-(--sk-3) transition-colors duration-200 ease-out group-hover/card:!text-primary group-has-[:focus-visible]/card:!text-primary" />
        <div className="flex flex-col gap-1">
          {bar("w-16", "bg-(--sk-0)", "h-1")}
          {bar("w-24", "bg-(--sk-1)", "h-1")}
        </div>
      </div>
    </div>
  ),
  tooltip: () => (
    <div className="flex flex-col items-center gap-1.5">
      <div className={`relative flex h-6 items-center rounded-md bg-(--sk-3) px-2.5 ${hl}`}>
        {bar("w-12", "bg-(--sk-0)", "h-1")}
        <div className="absolute -bottom-1 left-1/2 size-2 -translate-x-1/2 rotate-45 bg-inherit" />
      </div>
      <div className="flex h-8 w-20 items-center justify-center rounded-md border border-(--sk-2)">{bar("w-10", "bg-(--sk-2)", "h-1")}</div>
    </div>
  ),
  "tree-view": () => (
    <div className="flex w-40 flex-col gap-1.5">
      <div className="flex items-center gap-1.5">
        <FolderOpen className={icon} />
        {bar("w-14", "bg-(--sk-3)")}
      </div>
      <div className="ml-1.5 flex flex-col gap-1.5 border-l border-(--sk-2) pl-3">
        {bar("w-16")}
        <div className={`-ml-1.5 rounded-sm px-1.5 py-1 ${hl.replace("!bg-primary", "!bg-primary/25")}`}>{bar("w-12", "bg-(--sk-3)")}</div>
        {bar("w-14")}
      </div>
      <div className="flex items-center gap-1.5">
        <Folder className={icon} />
        {bar("w-12")}
      </div>
    </div>
  ),
  morph: () => (
    <div className="flex items-center gap-3">
      <div className="flex h-6 w-12 items-center justify-center rounded-md bg-(--sk-3)">{bar("w-6", "bg-(--sk-0)", "h-1")}</div>
      <div className="flex gap-0.5">
        <Rows n={3}>{(i) => <div key={i} className="size-1 rounded-full bg-(--sk-2)" style={{ opacity: 0.4 + i * 0.3 }} />}</Rows>
      </div>
      <div className={`${panel} flex w-20 flex-col gap-1.5 p-2.5`}>
        {bar("w-2/3", `bg-(--sk-3) ${hl}`, "h-1")}
        {bar("w-full", "bg-(--sk-0)", "h-1")}
        {bar("w-1/2", "bg-(--sk-0)", "h-1")}
      </div>
    </div>
  ),
  "aurora-background": () => (
    <div className={`${panel} relative h-24 w-40 overflow-hidden`}>
      <div className="absolute -top-6 left-2 h-14 w-24 -rotate-6 rounded-full bg-(--sk-2) blur-md" />
      <div className={`absolute -top-4 right-0 h-10 w-24 rotate-6 rounded-full bg-(--sk-3) opacity-60 blur-md ${hl}`} />
      <div className="absolute bottom-4 left-1/2 flex w-20 -translate-x-1/2 flex-col items-center gap-1">
        {bar("w-16", "bg-(--sk-3)", "h-1")}
        {bar("w-10", "bg-(--sk-0)", "h-1")}
      </div>
    </div>
  ),
  "field-background": () => (
    <div className={`${panel} grid h-24 w-40 grid-cols-9 place-items-center p-2`}>
      {Array.from({ length: 45 }, (_, i) => (
        <div key={i} className={[20, 21, 29].includes(i) ? `size-1.5 rounded-full bg-(--sk-3) ${hl}` : "size-1 rounded-full bg-(--sk-2)"} />
      ))}
    </div>
  ),
  "flow-background": () => (
    <div className={`${panel} relative h-24 w-40 overflow-hidden`}>
      {[
        ["left-2 top-3 w-20", "bg-(--sk-2)"],
        ["left-10 top-8 w-24", `bg-(--sk-3) ${hl}`],
        ["left-4 top-14 w-16", "bg-(--sk-2)"],
        ["left-16 top-[4.5rem] w-20", "bg-(--sk-2)"],
      ].map(([place, tone], i) => (
        <div key={i} className={`absolute h-3 rounded-[50%] border-t-2 border-(--sk-2) ${place}`} style={{ rotate: `${i % 2 ? -8 : 10}deg` }}>
          <div className={`absolute -top-0.5 right-1 size-1 rounded-full ${tone}`} />
        </div>
      ))}
    </div>
  ),
  "beams-background": () => (
    <div className={`${panel} relative h-24 w-40 overflow-hidden`}>
      {[1, 2, 3, 4].map((i) => (
        <div key={`v${i}`} className="absolute inset-y-0 w-px bg-(--sk-0)" style={{ left: `${i * 20}%` }} />
      ))}
      {[1, 2].map((i) => (
        <div key={`h${i}`} className="absolute inset-x-0 h-px bg-(--sk-0)" style={{ top: `${i * 33}%` }} />
      ))}
      <div className={`absolute top-[33%] left-[30%] h-0.5 w-12 -translate-y-px rounded-full bg-(--sk-3) ${hl}`} />
      <div className="absolute top-[20%] left-[60%] h-6 w-0.5 -translate-x-px rounded-full bg-(--sk-2)" />
    </div>
  ),
  "contours-background": () => (
    <div className={`${panel} relative h-24 w-40 overflow-hidden`}>
      {[88, 64, 42, 22].map((size, i) => (
        <div
          key={size}
          className={`absolute top-1/2 left-[40%] -translate-1/2 rounded-[45%] border ${i === 1 ? `border-(--sk-3) ${hl.replaceAll("bg-primary", "border-primary")}` : "border-(--sk-2)"}`}
          style={{ width: size * 1.3, height: size * 0.8, rotate: `${i * 8}deg` }}
        />
      ))}
    </div>
  ),
  "halftone-background": () => (
    <div className={`${panel} grid h-24 w-40 grid-cols-10 place-items-center p-2`}>
      {Array.from({ length: 50 }, (_, i) => {
        const size = Math.max(0, 1 - Math.hypot((i % 10) - 3, Math.floor(i / 10) - 2) / 4.5);
        return <div key={i} className={`rounded-full ${i === 23 ? `bg-(--sk-3) ${hl}` : "bg-(--sk-2)"}`} style={{ width: 2 + size * 6, height: 2 + size * 6 }} />;
      })}
    </div>
  ),
  "waves-background": () => (
    <div className={`${panel} flex h-24 w-40 flex-col justify-center gap-1.5 overflow-hidden px-1`}>
      {[0, 1, 2, 3, 4].map((i) => (
        <div key={i} className="flex">
          {[0, 1, 2, 3].map((j) => (
            <div
              key={j}
              className={`h-3 flex-1 rounded-[50%] ${j % 2 ? "border-b-2" : "border-t-2"} ${i === 2 ? "border-(--sk-3)" : "border-(--sk-2)"}`}
              style={{ translate: `${i * 4}px 0` }}
            />
          ))}
        </div>
      ))}
    </div>
  ),
  "rain-background": () => (
    <div className={`${panel} relative h-24 w-40 overflow-hidden`}>
      {[
        [30, 40, [36, 22, 10]],
        [105, 55, [44, 28, 12]],
      ].map(([x, y, rings], i) =>
        (rings as number[]).map((size, j) => (
          <div
            key={`${i}${j}`}
            className={`absolute -translate-1/2 rounded-full border ${i === 1 && j === 1 ? `border-(--sk-3) ${hl.replaceAll("bg-primary", "border-primary")}` : "border-(--sk-2)"}`}
            style={{ left: x as number, top: y as number, width: size, height: size, opacity: 1 - j * 0.2 }}
          />
        )),
      )}
    </div>
  ),
  "constellation-background": () => (
    <div className={`${panel} relative h-24 w-40 overflow-hidden`}>
      {[
        [20, 30, 40, 14],
        [60, 44, 34, -38],
        [90, 22, 32, 56],
        [108, 50, 30, 28],
      ].map(([x, y, length, angle], i) => (
        <div key={`l${i}`} className="absolute h-px origin-left bg-(--sk-2)" style={{ left: x, top: y, width: length, rotate: `${angle}deg` }} />
      ))}
      {[
        [20, 30],
        [58, 40],
        [86, 20],
        [108, 50],
        [130, 66],
      ].map(([x, y], i) => (
        <div key={`p${i}`} className={`absolute size-1.5 -translate-1/2 rounded-full ${i === 2 ? `bg-(--sk-3) ${hl}` : "bg-(--sk-3)"}`} style={{ left: x, top: y }} />
      ))}
    </div>
  ),
  "pixels-background": () => (
    <div className={`${panel} grid h-24 w-40 grid-cols-10 gap-0.5 p-2`}>
      {Array.from({ length: 50 }, (_, i) => (
        <div key={i} className={`rounded-[1px] ${i === 27 ? `bg-(--sk-3) ${hl}` : [3, 4, 13, 14, 15, 24, 25, 26, 35, 36, 41, 42, 8, 19].includes(i) ? "bg-(--sk-2)" : ""}`} />
      ))}
    </div>
  ),
  "horizon-background": () => (
    <div className={`${panel} relative h-24 w-40 overflow-hidden`}>
      <div className={`absolute inset-x-0 top-[42%] h-px bg-(--sk-3) ${hl}`} />
      <div className="absolute inset-x-0 top-[42%] bottom-0 [perspective:80px]">
        <div
          className="absolute inset-x-[-50%] top-0 h-[200%] origin-top [transform:rotateX(60deg)]"
          style={{
            backgroundImage: "linear-gradient(var(--sk-2) 1px, transparent 1px), linear-gradient(90deg, var(--sk-2) 1px, transparent 1px)",
            backgroundSize: "16px 16px",
          }}
        />
      </div>
    </div>
  ),
  "glyphs-background": () => (
    <div className={`${panel} flex h-24 w-40 flex-col justify-center gap-0.5 overflow-hidden px-3 font-mono text-[10px] leading-none text-(--sk-2)`}>
      {["{ } 0 1 / <", "1 = > [ ] 0", "* 0 { 1 } :", "; < / 1 0 ="].map((line, i) => (
        <div key={i} className="tracking-[0.2em] whitespace-nowrap">
          {i === 1 ? (
            <>
              1 = <span className={`text-(--sk-3) ${hlText}`}>&gt;</span> [ ] 0
            </>
          ) : (
            line
          )}
        </div>
      ))}
    </div>
  ),
  "silk-background": () => (
    <div className={`${panel} relative h-24 w-40 overflow-hidden`}>
      {[-6, 22, 50, 78, 106].map((left, i) => (
        <div key={left} className="absolute -top-6 h-36 w-9 rotate-[24deg] rounded-[45%] bg-linear-to-r from-(--sk-2) to-transparent opacity-70" style={{ left: left + 8, width: 30 + (i % 2) * 10 }} />
      ))}
      <div className={`absolute -top-6 left-[5.4rem] h-36 w-0.5 rotate-[24deg] rounded-full bg-(--sk-3) ${hl}`} />
    </div>
  ),
  "caustics-background": () => (
    <div className={`${panel} relative h-24 w-40 overflow-hidden`}>
      {[
        [-14, -16, 58, 48],
        [38, -22, 52, 46],
        [84, -12, 60, 50],
        [-20, 28, 54, 54],
        [30, 22, 60, 44],
        [84, 34, 50, 40],
        [128, 26, 50, 56],
        [28, 62, 64, 48],
      ].map(([left, top, width, height], i) => (
        <div key={i} className="absolute rounded-[38%] border border-(--sk-2)" style={{ left, top, width, height, rotate: `${i * 23}deg` }} />
      ))}
      <div className={`absolute top-6 left-[5.4rem] size-2 rounded-full bg-(--sk-3) blur-[1px] ${hl}`} />
    </div>
  ),
  "rays-background": () => (
    <div className={`${panel} relative h-24 w-40 overflow-hidden`}>
      {[-58, -36, -14, 8, 30].map((angle, i) => (
        <div
          key={angle}
          className={`absolute -top-3 left-[6.5rem] h-32 origin-top bg-linear-to-b to-transparent [clip-path:polygon(45%_0,55%_0,100%_100%,0_100%)] ${i === 2 ? "from-(--sk-3)" : "from-(--sk-2)"}`}
          style={{ width: 22, rotate: `${-angle}deg`, translate: "-50% 0" }}
        />
      ))}
      <div className={`absolute -top-1.5 left-[6.5rem] h-3 w-6 -translate-x-1/2 rounded-full bg-(--sk-3) blur-[2px] ${hl}`} />
    </div>
  ),
  "starfield-background": () => (
    <div className={`${panel} relative h-24 w-40 overflow-hidden`}>
      {Array.from({ length: 22 }, (_, i) => {
        const angle = i * 2.399963;
        const r = 14 + ((i * 37) % 62);
        return (
          <div
            key={i}
            className={`absolute top-1/2 left-1/2 h-0.5 rounded-full ${i === 5 ? `bg-(--sk-3) ${hl}` : "bg-(--sk-2)"}`}
            style={{ width: 2 + r / 9, transform: `rotate(${angle.toFixed(3)}rad) translateX(${r}px)`, transformOrigin: "0 50%" }}
          />
        );
      })}
    </div>
  ),
  "orbits-background": () => (
    <div className={`${panel} relative h-24 w-40 overflow-hidden`}>
      <div className="absolute top-1/2 left-1/2 -rotate-12">
        {[34, 70, 108, 150].map((size) => (
          <div key={size} className="absolute -translate-1/2 rounded-[50%] border border-(--sk-2)" style={{ width: size, height: size * 0.42 }} />
        ))}
        {[
          [14, 4],
          [-34, 5],
          [46, -12],
        ].map(([x, y], i) => (
          <div key={i} className={`absolute size-1.5 -translate-1/2 rounded-full bg-(--sk-3) ${i === 2 ? hl : ""}`} style={{ left: x, top: y }} />
        ))}
      </div>
    </div>
  ),
  "moire-background": () => (
    <div className={`${panel} relative h-24 w-40 overflow-hidden`}>
      {[0, 1].map((set) =>
        [16, 32, 48, 64, 80, 96, 112].map((size) => (
          <div
            key={`${set}${size}`}
            className={`absolute top-1/2 -translate-1/2 rounded-full border ${set === 1 && size === 48 ? `border-(--sk-3) ${hl.replaceAll("bg-primary", "border-primary")}` : "border-(--sk-2)"}`}
            style={{ left: set ? "60%" : "42%", width: size, height: size }}
          />
        )),
      )}
    </div>
  ),
  "weave-background": () => (
    <div className={`${panel} grid h-24 w-40 grid-cols-6 overflow-hidden`}>
      {Array.from({ length: 24 }, (_, i) => (
        <div key={i} className="relative size-[1.66rem] overflow-hidden" style={{ rotate: [0, 3, 4, 7, 9, 10, 14, 17, 18, 20, 23].includes(i) ? "90deg" : undefined }}>
          <div className={`absolute -top-1/2 -left-1/2 size-full rounded-full border-2 ${i === 9 ? `border-(--sk-3) ${hl.replaceAll("bg-primary", "border-primary")}` : "border-(--sk-2)"}`} />
          <div className="absolute top-1/2 left-1/2 size-full rounded-full border-2 border-(--sk-2)" />
        </div>
      ))}
    </div>
  ),
  "sphere-background": () => (
    <div className={`${panel} relative h-24 w-40 overflow-hidden`}>
      {Array.from({ length: 90 }, (_, i) => {
        const y = 1 - (2 * (i + 0.5)) / 90;
        const ring = Math.sqrt(1 - y * y);
        const angle = i * 2.399963;
        const front = Math.sin(angle) * ring;
        if (front < -0.1) return null;
        return (
          <div
            key={i}
            className={`absolute size-[3px] -translate-1/2 rounded-full ${y < -0.35 && y > -0.75 ? `bg-(--sk-3) ${hl}` : "bg-(--sk-2)"}`}
            style={{ left: `calc(50% + ${(Math.cos(angle) * ring * 38).toFixed(1)}px)`, top: `calc(50% - ${(y * 38).toFixed(1)}px)` }}
          />
        );
      })}
    </div>
  ),
  "fluted-background": () => (
    <div className={`${panel} relative flex h-24 w-40 overflow-hidden`}>
      {[0.25, 0.5, 0.85, 1, 0.7, 0.35, 0.2, 0.45, 0.8, 0.5].map((light, i) => (
        <div key={i} className={`h-full flex-1 [mask-image:linear-gradient(to_right,transparent,black)] ${i === 3 ? `bg-(--sk-3) ${hl}` : "bg-(--sk-2)"}`} style={{ opacity: light }} />
      ))}
    </div>
  ),
  "liquid-background": () => (
    <div className={`${panel} relative h-24 w-40 overflow-hidden`}>
      <div className="absolute top-3 left-4 h-14 w-[4.5rem] rotate-12 rounded-[55%_45%_60%_40%/50%_60%_40%_50%] border-2 border-(--sk-2)" />
      <div className={`absolute top-10 left-[5.75rem] size-10 rounded-full border-2 border-(--sk-3) ${hl.replaceAll("bg-primary", "border-primary")}`} />
      <div className="absolute top-3 right-4 size-4 rounded-full border-2 border-(--sk-2)" />
      <div className="absolute bottom-2 left-12 size-3 rounded-full border-2 border-(--sk-2)" />
    </div>
  ),
  "cubes-background": () => (
    <div className={`${panel} relative h-24 w-40 overflow-hidden`}>
      {[
        [80, 26, 10],
        [56, 38, 6],
        [104, 38, 16],
        [32, 50, 12],
        [80, 50, 22],
        [128, 50, 8],
        [56, 62, 14],
        [104, 62, 6],
        [80, 74, 10],
      ].map(([x, y, rise], i) => (
        <div key={i} className="absolute" style={{ left: x - 24, top: y - rise }}>
          <div className={`h-6 w-12 [clip-path:polygon(50%_0,100%_50%,50%_100%,0_50%)] ${i === 4 ? `bg-(--sk-3) ${hl}` : "bg-(--sk-2)"}`} />
          <div className="absolute top-3 left-0 h-9 w-6 bg-(--sk-0) [clip-path:polygon(0_0,100%_33%,100%_100%,0_67%)]" />
          <div className="absolute top-3 left-6 h-9 w-6 bg-(--sk-1) [clip-path:polygon(100%_0,0_33%,0_100%,100%_67%)]" />
        </div>
      ))}
    </div>
  ),
  "ripples-background": () => (
    <div className={`${panel} relative h-24 w-40 overflow-hidden`}>
      {[
        [46, 34, [84, 64, 44]],
        [112, 60, [70, 50, 30, 12]],
      ].map(([x, y, rings], i) =>
        (rings as number[]).map((size, j) => (
          <div
            key={`${i}${j}`}
            className={`absolute -translate-1/2 rounded-[50%] border-t-2 ${i === 1 && j === 2 ? `border-(--sk-3) ${hl.replaceAll("bg-primary", "border-primary")}` : "border-(--sk-2)"}`}
            style={{ left: x as number, top: y as number, width: size, height: size * 0.5 }}
          />
        )),
      )}
    </div>
  ),
  "compass-background": () => (
    <div className={`${panel} grid h-24 w-40 grid-cols-8 place-items-center p-2`}>
      {Array.from({ length: 40 }, (_, i) => {
        const angle = Math.atan2(Math.floor(i / 8) - 1.6, (i % 8) - 4.6);
        return <div key={i} className={`h-0.5 w-3 rounded-full ${[12, 13, 20, 21].includes(i) ? `bg-(--sk-3) ${hl}` : "bg-(--sk-2)"}`} style={{ rotate: `${angle.toFixed(3)}rad` }} />;
      })}
    </div>
  ),
  "strands-background": () => (
    <div className={`${panel} relative h-24 w-40 overflow-hidden`}>
      {Array.from({ length: 11 }, (_, i) => (
        <div key={i} className="absolute top-1/2 left-1/2 h-px w-48 bg-(--sk-2)" style={{ translate: "-50% 0", rotate: `${(i - 5) * 5 - 8}deg` }} />
      ))}
      <div className={`absolute top-1/2 left-1/2 h-1 w-8 -translate-1/2 -rotate-[8deg] rounded-full bg-(--sk-3) ${hl}`} />
    </div>
  ),
  "flock-background": () => (
    <div className={`${panel} relative h-24 w-40 overflow-hidden`}>
      {Array.from({ length: 34 }, (_, i) => {
        const along = i / 33;
        const spread = Math.sin(along * Math.PI) * 26;
        const x = 18 + along * 122;
        const y = 58 - Math.sin(along * 3) * 24 + (((i * 29) % 17) / 17 - 0.5) * spread;
        return (
          <div
            key={i}
            className={`absolute h-1 w-1.5 [clip-path:polygon(100%_50%,0_0,25%_50%,0_100%)] ${i === 20 ? `bg-(--sk-3) ${hl}` : "bg-(--sk-2)"}`}
            style={{ left: x.toFixed(1) + "px", top: y.toFixed(1) + "px", rotate: `${(-Math.cos(along * 3) * 30).toFixed(1)}deg` }}
          />
        );
      })}
    </div>
  ),
  "resonance-background": () => (
    <div className={`${panel} relative h-24 w-40 overflow-hidden`}>
      {Array.from({ length: 27 * 15 }, (_, i) => {
        const column = i % 27, row = Math.floor(i / 27);
        const x = (column / 26) * Math.PI * 1.7, y = (row / 14) * Math.PI;
        const move = Math.cos(2 * x) * Math.cos(3 * y) - Math.cos(3 * x) * Math.cos(2 * y);
        if (Math.abs(move) >= 0.24) return null;
        return <div key={i} className={`absolute size-0.5 rounded-full ${column > 17 ? `bg-(--sk-3) ${hl}` : "bg-(--sk-2)"}`} style={{ left: 8 + column * 5.5, top: 7 + row * 5.7 }} />;
      })}
    </div>
  ),
  "tiles-background": () => (
    <div className={`${panel} grid h-24 w-40 grid-cols-10 gap-0.5 p-1`}>
      {Array.from({ length: 60 }, (_, i) => {
        const column = i % 10, row = Math.floor(i / 10);
        const off = Math.abs(row - (3.6 - Math.sin(column * 0.55) * 2.1));
        const turned = off < 1;
        const turning = !turned && off < 1.7;
        return <div key={i} className={`${turned ? ((i * 7) % 3 ? "bg-(--sk-2)" : `bg-(--sk-3) ${hl}`) : "bg-(--sk-0) opacity-60"} ${turning ? "scale-x-[0.35] bg-(--sk-2)! opacity-100!" : ""}`} />;
      })}
    </div>
  ),
  "grain-background": () => (
    <div className={`${panel} relative h-24 w-40 overflow-hidden`}>
      {Array.from({ length: 330 }, (_, i) => {
        const x = Math.abs(Math.sin(i * 12.9898) * 43758.5453) % 1, y = Math.abs(Math.sin(i * 78.233) * 24634.6345) % 1;
        const near = 1 - Math.hypot(x - 0.74, (y - 0.4) * 0.7) * 1.7;
        if (near < Math.abs(Math.sin(i * 3.7) * 9631.7) % 1) return null;
        return <div key={i} className={`absolute size-[3px] rounded-full ${x < 0.66 ? `bg-(--sk-3) ${hl}` : "bg-(--sk-2)"}`} style={{ left: `${(x * 98).toFixed(1)}%`, top: `${(y * 97).toFixed(1)}%` }} />;
      })}
    </div>
  ),
  "dither-background": () => (
    <div className={`${panel} grid h-24 w-40 grid-cols-20 overflow-hidden`}>
      {Array.from({ length: 240 }, (_, i) => {
        const column = i % 20, row = Math.floor(i / 20);
        const light = column / 20 + (1 - row / 12) * 0.35 - 0.2;
        const step = [0, 0.5, 0.75, 0.25][(row % 2) * 2 + (column % 2)];
        return <div key={i} className={light > step + 0.06 ? (light > 0.9 && step < 0.6 ? `bg-(--sk-3) ${hl}` : "bg-(--sk-2)") : ""} />;
      })}
    </div>
  ),
  "matrix-background": () => (
    <div className={`${panel} grid h-24 w-40 grid-cols-14 place-items-center p-1.5`}>
      {Array.from({ length: 112 }, (_, i) => {
        const wave = 0.5 + 0.5 * Math.cos(Math.hypot((i % 14) - 5, Math.floor(i / 14) - 3.5) * 1.45);
        return <div key={i} className={`size-1.5 rounded-full ${wave > 0.8 ? `bg-(--sk-3) ${hl}` : wave > 0.4 ? "bg-(--sk-2)" : "bg-(--sk-0)"}`} />;
      })}
    </div>
  ),
  "engrave-background": () => (
    <div className={`${panel} relative h-24 w-40 overflow-hidden`}>
      {Array.from({ length: 15 * 32 }, (_, i) => {
        const column = i % 32, row = Math.floor(i / 32);
        const hill = Math.exp(-(((column - 19) / 6) ** 2) - ((row - 8) / 4.5) ** 2);
        const shade = Math.max(0, (column - 19) / 6) * hill;
        return (
          <div
            key={i}
            className={`absolute w-[5.5px] ${hill > 0.45 && column < 19 ? `bg-(--sk-3) ${hl}` : "bg-(--sk-2)"}`}
            style={{ left: column * 5, top: Number((row * 7 + 3 - hill * 11).toFixed(1)), height: Number((1 + shade * 6).toFixed(1)) }}
          />
        );
      })}
    </div>
  ),
  "pendulum-background": () => (
    <div className={`${panel} relative h-24 w-40 overflow-hidden`}>
      {[0, 1, 2, 3, 4, 5, 6, 7, 8].map((i) => (
        <div key={i} className="absolute top-0 w-px origin-top bg-(--sk-0)" style={{ left: 14 + i * 16.5, height: 30 + i * 6, rotate: `${(Math.sin(i * 0.8 + 0.4) * 13).toFixed(1)}deg` }}>
          <div className={`absolute -bottom-1 left-1/2 size-2 -translate-x-1/2 rounded-full ${i % 4 === 2 ? `bg-(--sk-3) ${hl}` : "bg-(--sk-2)"}`} />
        </div>
      ))}
    </div>
  ),
  "charge-background": () => (
    <div className={`${panel} relative h-24 w-40 overflow-hidden`}>
      {[8, 26, 48, 74, 106].map((height) => (
        <div key={height} className="absolute left-11 w-[72px] rounded-[50%] border border-(--sk-2)" style={{ top: 48 - height / 2, height }} />
      ))}
      <div className="absolute top-12 left-11 h-px w-[72px] bg-(--sk-2)" />
      <div className={`absolute top-[43px] left-[39px] size-2.5 rounded-full bg-(--sk-3) ${hl}`} />
      <div className="absolute top-[43px] left-[111px] size-2.5 rounded-full border-2 border-(--sk-3) bg-(--sk-1)" />
    </div>
  ),
  "harp-background": () => (
    <div className={`${panel} relative h-24 w-40 overflow-hidden`}>
      {[0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map((i) => {
        const swing = i === 5 ? 9 : i === 4 ? 5 : 0;
        if (!swing) return <div key={i} className="absolute inset-y-0 w-px bg-(--sk-2)" style={{ left: 12 + i * 15 }} />;
        return Array.from({ length: 24 }, (_, j) => (
          <div key={`${i}-${j}`} className={`absolute h-[4.5px] w-0.5 bg-(--sk-3) ${hl}`} style={{ left: Number((12 + i * 15 + Math.sin(((j + 0.5) / 24) * Math.PI) * swing).toFixed(1)), top: j * 4 }} />
        ));
      })}
    </div>
  ),
  "dawn-background": () => (
    <div className={`${panel} flex h-24 w-40 flex-col justify-end overflow-hidden`}>
      <div className="h-3 bg-(--sk-0)" />
      <div className="h-3.5 bg-(--sk-2) opacity-60" />
      <div className="h-4 bg-(--sk-2)" />
      <div className={`h-5 bg-(--sk-3) ${hl}`} />
    </div>
  ),
  "eclipse-background": () => (
    <div className={`${panel} relative h-24 w-40 overflow-hidden`}>
      <div className="absolute top-10 left-1/2 size-64 -translate-x-1/2 rounded-full bg-(--sk-0)" />
      <div className={`absolute top-13 left-1/2 size-64 -translate-x-1/2 rounded-full bg-(--sk-3) ${hl}`} />
      <div className="absolute top-14 left-1/2 size-64 -translate-x-1/2 rounded-full bg-(--sk-1)" />
    </div>
  ),
  "sweep-background": () => (
    <div className={`${panel} relative h-24 w-40 overflow-hidden`}>
      <div className="absolute inset-0 bg-(--sk-0) [clip-path:polygon(62%_100%,20%_0,56%_0)]" />
      <div className="absolute inset-0 bg-(--sk-2) [clip-path:polygon(62%_100%,56%_0,78%_0)]" />
      <div className={`absolute inset-0 bg-(--sk-3) [clip-path:polygon(62%_100%,78%_0,94%_0)] ${hl}`} />
    </div>
  ),
  "slats-background": () => (
    <div className={`${panel} flex h-24 w-40 items-end gap-px overflow-hidden`}>
      {[84, 62, 44, 30, 22, 22, 30, 44, 62, 84].map((height, i) => (
        <div key={i} className="flex flex-1 flex-col justify-end bg-(--sk-0)" style={{ height: `${height}%` }}>
          <div className={`h-2/5 bg-(--sk-2) ${i % 9 === 0 ? `!bg-(--sk-3) ${hl}` : ""}`} />
        </div>
      ))}
    </div>
  ),
  "arcs-background": () => (
    <div className={`${panel} relative h-24 w-40 overflow-hidden`}>
      <div className="absolute -right-21 -bottom-21 size-42 rounded-full bg-(--sk-0)" />
      <div className="absolute -right-16 -bottom-16 size-32 rounded-full bg-(--sk-2)" />
      <div className={`absolute -right-11 -bottom-11 size-22 rounded-full bg-(--sk-3) ${hl}`} />
      <div className="absolute -right-6 -bottom-6 size-12 rounded-full bg-(--sk-1)" />
    </div>
  ),
  "blueprint-background": () => (
    <div className={`${panel} relative h-24 w-40 overflow-hidden`}>
      <div
        className="absolute inset-0"
        style={{ backgroundImage: "linear-gradient(var(--sk-0) 1px, transparent 1px), linear-gradient(90deg, var(--sk-0) 1px, transparent 1px)", backgroundSize: "8px 8px" }}
      />
      {[16, 56, 96, 136].flatMap((left) =>
        [24, 64].map((top) => (
          <div key={`${left}-${top}`}>
            <div className={`absolute h-px w-2.25 -translate-x-1 bg-(--sk-3) ${hl}`} style={{ left, top }} />
            <div className={`absolute h-2.25 w-px -translate-y-1 bg-(--sk-3) ${hl}`} style={{ left, top }} />
          </div>
        )),
      )}
    </div>
  ),
  "pinholes-background": () => (
    <div className={`${panel} relative h-24 w-40 overflow-hidden`}>
      {Array.from({ length: 180 }, (_, i) => {
        const row = Math.floor(i / 18), x = (i % 18) * 9 + (row % 2) * 4.5 + 2, y = row * 9.5 + 3;
        const away = Math.hypot((x - 80) / 80, (y - 48) / 48);
        if (away < 0.62) return null;
        return <div key={i} className={`absolute size-0.75 rounded-full ${x < 60 && y > 44 && away > 0.9 ? `bg-(--sk-3) ${hl}` : "bg-(--sk-2)"}`} style={{ left: x, top: y }} />;
      })}
    </div>
  ),
  "margins-background": () => (
    <div className={`${panel} relative h-24 w-40 overflow-hidden`}>
      <div className="absolute inset-0 bg-[repeating-linear-gradient(-45deg,var(--sk-2)_0_1px,transparent_1px_5px)]" />
      <div className="absolute inset-x-6 inset-y-4 border border-(--sk-2) bg-(--sk-1)" />
      {["top-3.5 left-5.5", "top-3.5 right-5.5", "bottom-3.5 left-5.5", "right-5.5 bottom-3.5"].map((corner) => (
        <div key={corner} className={`absolute size-1.5 bg-(--sk-3) ${corner} ${hl}`} />
      ))}
    </div>
  ),
  "quilt-background": () => (
    <div className={`${panel} grid h-24 w-40 grid-cols-5 grid-rows-3 overflow-hidden`}>
      {[null, null, null, null, "rounded-tl-full bg-(--sk-2)", null, null, null, `bg-(--sk-3) [clip-path:polygon(100%_0,100%_100%,0_100%)] ${hl}`, "rounded-br-full bg-(--sk-0)", null, null, "rounded-tr-full bg-(--sk-2)", "scale-75 rounded-full bg-(--sk-0)", `rounded-bl-full bg-(--sk-3) ${hl}`].map((shape, i) => (
        <div key={i} className={shape ?? ""} />
      ))}
    </div>
  ),
  "paper-background": () => (
    <div className={`${panel} relative h-24 w-40 overflow-hidden`}>
      <div className="absolute inset-0 bg-(--sk-0) [clip-path:polygon(0_0,46%_0,30%_58%,0_40%)]" />
      <div className="absolute inset-0 bg-(--sk-2) opacity-50 [clip-path:polygon(46%_0,100%_0,100%_30%,30%_58%)]" />
      <div className="absolute inset-0 bg-(--sk-0) [clip-path:polygon(30%_58%,100%_30%,100%_100%,52%_100%)]" />
      <div className={`absolute top-1/2 left-1/3 h-0.5 w-16 -rotate-14 rounded-full bg-(--sk-3) ${hl}`} />
    </div>
  ),
  "mesh-background": () => (
    <div className={`${panel} relative h-24 w-40 overflow-hidden`}>
      <div className="absolute -top-8 right-6 h-20 w-24 rounded-full bg-(--sk-0) blur-md" />
      <div className="absolute -right-8 -bottom-10 size-24 rounded-full bg-(--sk-2) blur-md" />
      <div className={`absolute top-7 right-5 size-12 rounded-full bg-(--sk-3) blur-md ${hl}`} />
    </div>
  ),
  "gradient-background": () => (
    <div className={`${panel} relative h-24 w-40 overflow-hidden`}>
      <div className="absolute -top-10 -left-6 size-24 rounded-full bg-(--sk-0) blur-md" />
      <div className="absolute -right-6 -bottom-12 size-28 rounded-full bg-(--sk-2) blur-md" />
      <div className="absolute top-5 left-9 size-3.5 rounded-full border-2 border-(--sk-1) bg-(--sk-2)" />
      <div className={`absolute right-10 bottom-6 size-4.5 rounded-full border-2 border-(--sk-1) bg-(--sk-3) ${hl}`} />
    </div>
  ),
  "window-background": () => (
    <div className={`${panel} relative h-24 w-40 overflow-hidden`}>
      <div className="absolute -top-2 right-5 grid h-28 w-20 skew-x-[-12deg] skew-y-[18deg] grid-cols-3 grid-rows-4 gap-1">
        {Array.from({ length: 12 }, (_, i) => (
          <div key={i} className={i === 4 ? `bg-(--sk-3) ${hl}` : i % 5 === 0 ? "bg-(--sk-2)" : "bg-(--sk-0)"} />
        ))}
      </div>
    </div>
  ),
  "ridges-background": () => (
    <div className={`${panel} relative h-24 w-40 overflow-hidden`}>
      <div className="absolute inset-0 bg-(--sk-0) [clip-path:polygon(0_52%,14%_40%,28%_54%,48%_26%,62%_46%,78%_32%,100%_56%,100%_100%,0_100%)]" />
      <div className="absolute inset-0 bg-(--sk-2) [clip-path:polygon(0_62%,18%_72%,36%_54%,56%_74%,74%_56%,100%_74%,100%_100%,0_100%)]" />
      <div className={`absolute inset-0 bg-(--sk-3) [clip-path:polygon(0_88%,24%_76%,46%_90%,70%_78%,100%_90%,100%_100%,0_100%)] ${hl}`} />
    </div>
  ),
  "gels-background": () => (
    <div className={`${panel} relative h-24 w-40 overflow-hidden`}>
      {[-90, -68, -46, -24, -2].map((turn, i) => (
        <div
          key={turn}
          className={`absolute -right-3 -bottom-1 h-22 w-8 origin-bottom rounded-sm opacity-70 ${i === 2 ? `bg-(--sk-3) ${hl}` : i % 2 ? "bg-(--sk-2)" : "bg-(--sk-0)"}`}
          style={{ rotate: `${turn}deg` }}
        />
      ))}
    </div>
  ),
  "terrazzo-background": () => (
    <div className={`${panel} relative h-24 w-40 overflow-hidden`}>
      {[[6, 8, 16, 20], [34, 4, 9, 70], [58, 12, 13, 130], [92, 5, 10, 15], [118, 10, 18, 50], [146, 4, 9, 95], [10, 40, 10, 140], [138, 42, 13, 30], [4, 66, 14, 80], [32, 72, 18, 10], [64, 78, 9, 45], [86, 70, 14, 110], [116, 74, 10, 60], [136, 68, 17, 160]].map(([left, top, size, turn], i) => (
        <div
          key={i}
          className={`absolute [clip-path:polygon(22%_0,86%_12%,100%_64%,58%_100%,4%_70%)] ${i % 5 === 4 ? `bg-(--sk-3) ${hl}` : i % 2 ? "bg-(--sk-0)" : "bg-(--sk-2)"}`}
          style={{ left, top, width: size, height: size, rotate: `${turn}deg` }}
        />
      ))}
    </div>
  ),
  "scales-background": () => (
    <div className={`${panel} relative h-24 w-40 overflow-hidden`}>
      {[0, 1, 2, 3].flatMap((row) =>
        Array.from({ length: 6 }, (_, i) => (
          <div key={`${row}-${i}`} className="absolute size-10 rounded-full border-2 border-(--sk-2) bg-(--sk-1) p-1" style={{ left: i * 40 - (row % 2 ? 40 : 20), top: 34 + row * 14 }}>
            <div className={`size-full rounded-full border-2 ${row === 3 ? `border-(--sk-3) ${hl}` : "border-(--sk-0)"}`} />
          </div>
        )),
      )}
    </div>
  ),
  "loops-background": () => (
    <div className={`${panel} relative h-24 w-40 overflow-hidden`}>
      {["0110100110", "1001011001", "0100110110", "1011001001", "0110100101", "1001101100"].flatMap((line, y) =>
        [...line].map((turn, x) => (
          <div key={`${x}-${y}`} className={`absolute size-4 overflow-hidden ${turn === "1" ? "rotate-90" : ""}`} style={{ left: x * 16, top: y * 16 }}>
            {["-top-2 -left-2", "-right-2 -bottom-2"].map((corner) => (
              <div key={corner} className={`absolute size-4 rounded-full border-[1.5px] ${x > 6 && y > 2 ? `border-(--sk-3) ${hl}` : "border-(--sk-2)"} ${corner}`} />
            ))}
          </div>
        )),
      )}
    </div>
  ),
  "brushed-background": () => (
    <div className={`${panel} relative h-24 w-40 overflow-hidden`}>
      <div className="absolute inset-y-0 right-8 w-10 -skew-x-20 bg-(--sk-2) opacity-70" />
      <div className={`absolute inset-y-0 right-12 w-2.5 -skew-x-20 bg-(--sk-3) ${hl}`} />
      <div className="absolute inset-0 bg-[repeating-linear-gradient(var(--sk-0)_0_1px,transparent_1px_4px)] opacity-70" />
    </div>
  ),
  "rosette-background": () => (
    <div className={`${panel} relative h-24 w-40 overflow-hidden`}>
      {Array.from({ length: 9 }, (_, i) => (
        <div key={i} className="absolute top-1/2 right-8 h-9 w-24 -translate-y-1/2 translate-x-1/2 rounded-[50%] border border-(--sk-2)" style={{ rotate: `${i * 20}deg` }} />
      ))}
      <div className={`absolute top-1/2 right-8 size-7 -translate-y-1/2 translate-x-1/2 rounded-full border-2 border-(--sk-3) ${hl}`} />
    </div>
  ),
  "wash-background": () => (
    <div className={`${panel} relative h-24 w-40 overflow-hidden`}>
      <div className="absolute -top-3 right-3 h-18 w-20 rounded-[58%_42%_47%_53%/44%_56%_40%_60%] border-2 border-(--sk-2) bg-(--sk-0) opacity-80" />
      <div className={`absolute -right-5 -bottom-3 h-14 w-16 rounded-[44%_56%_60%_40%/58%_46%_54%_42%] border-2 border-(--sk-3) bg-(--sk-2) opacity-80 ${hl}`} />
      <div className="absolute right-16 -bottom-5 h-12 w-14 rounded-[50%_50%_38%_62%/60%_44%_56%_40%] border-2 border-(--sk-2) bg-(--sk-0) opacity-80" />
    </div>
  ),
  "pearl-orb": () => (
    <div className="relative size-24 overflow-hidden rounded-[52%_48%_46%_54%/48%_54%_46%_52%] bg-(--sk-2)">
      <div className="absolute -right-3 -bottom-4 size-16 rounded-full bg-(--sk-0) blur-md" />
      <div className={`absolute top-6 left-6 h-2 w-6 -rotate-[32deg] rounded-full bg-(--sk-3) ${hl}`} />
    </div>
  ),
  "ink-orb": () => (
    <div className="relative size-24 overflow-hidden rounded-full border-2 border-(--sk-2) bg-(--sk-1)">
      <div className="absolute top-8 left-3 h-9 w-11 rotate-12 rounded-[60%_40%_55%_45%/45%_60%_40%_55%] bg-(--sk-2)" />
      <div className={`absolute top-4 right-4 h-10 w-7 rotate-[24deg] rounded-[45%_55%_40%_60%/60%_45%_55%_40%] bg-(--sk-3) ${hl}`} />
    </div>
  ),
  "spool-orb": () => (
    <div className="relative size-24 -rotate-[14deg]">
      {[-40, -30, -20, -10, 0, 10, 20, 30, 40].map((y) => {
        const width = 2 * Math.sqrt(48 ** 2 - y ** 2);
        return (
          <div
            key={y}
            className={`absolute left-1/2 h-0.5 -translate-1/2 rounded-full ${y === 10 ? `bg-(--sk-3) ${hl}` : "bg-(--sk-2)"}`}
            style={{ width: `${width.toFixed(1)}px`, top: 48 + y }}
          />
        );
      })}
    </div>
  ),
  "quill-orb": () => (
    <div className="relative size-24">
      {Array.from({ length: 28 }, (_, i) => {
        const long = [46, 38, 43, 34][i % 4];
        return (
          <div key={i} className="absolute top-1/2 left-1/2 h-px origin-left bg-(--sk-2)" style={{ width: long, rotate: `${((i * 360) / 28).toFixed(2)}deg` }}>
            <div className={`absolute top-1/2 right-0 size-1.5 -translate-y-1/2 rounded-full ${[1, 2, 3, 15, 16, 17].includes(i) ? `bg-(--sk-3) ${hl}` : "bg-(--sk-2)"}`} />
          </div>
        );
      })}
    </div>
  ),
  "slice-orb": () => (
    <div className="relative size-24 -rotate-[14deg]">
      {[0, 7, -5, 9, -8, 4].map((slide, i) => {
        const top = i * 16;
        const nearest = Math.max(0, Math.abs(top + 7 - 48) - 7);
        const width = 2 * Math.sqrt(48 ** 2 - nearest ** 2) * 0.94;
        return [
          <div key={`back${i}`} className={`absolute left-1/2 h-3.5 -translate-x-1/2 rounded-sm bg-(--sk-3) ${hl}`} style={{ width: `${width.toFixed(1)}px`, top, marginLeft: -slide }} />,
          <div key={`front${i}`} className="absolute left-1/2 h-3.5 -translate-x-1/2 rounded-sm bg-(--sk-2)" style={{ width: `${width.toFixed(1)}px`, top, marginLeft: slide }} />,
        ];
      })}
    </div>
  ),
  "scroll-fade": () => (
    <div className={`${panel} flex h-24 w-36 flex-col gap-2 overflow-hidden p-3 [mask-image:linear-gradient(to_bottom,transparent,black_22%,black_78%,transparent)]`}>
      <Rows n={7}>
        {(i) => <div key={i}>{bar(["w-full", "w-4/5", "w-full", "w-2/3", "w-full", "w-3/4", "w-full"][i], i === 3 ? `bg-(--sk-3) ${hl}` : "bg-(--sk-0)", "h-1")}</div>}
      </Rows>
    </div>
  ),
};
