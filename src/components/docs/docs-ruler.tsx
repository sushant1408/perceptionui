"use client";

import dynamic from "next/dynamic";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { type KeyboardEvent, type MouseEvent, useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import { cn } from "@/registry/perception/lib/utils";
import type { DocsSection } from "./sidebar-sections";

const PageLook = dynamic(() => import("./page-look").then((file) => file.PageLook), { ssr: false });

/** A name's height in the list, and how many show above and below the one picked. */
const ROW = 30;
const SIDE = 6;
const ROWS = SIDE * 2 + 1;

const card = "bg-popover shadow-[0_0_0_1px_var(--border),0_24px_48px_-16px_oklch(0_0_0/0.5)]";
const opensHere = (event: MouseEvent) => !event.metaKey && !event.ctrlKey && !event.shiftKey;

/**
 * Every docs page on one ruler, a tick for each. Pointing at it magnifies the ticks there and lists their
 * names beside them, with a look at the one picked. The list is a list: it scrolls, and its rows open.
 */
export function DocsRuler({ sections }: { sections: DocsSection[] }) {
  const pathname = usePathname();
  const router = useRouter();
  const pages = useMemo(
    () => sections.flatMap((section) => section.pages.map((page, i) => ({ ...page, section: section.name, opens: i === 0 }))),
    [sections],
  );
  const active = pages.findIndex((page) => page.url === pathname);
  // So few that they all fit: the ticks stand as far apart as the names, and nothing needs to move.
  const few = pages.length <= ROWS;

  const [at, setAt] = useState<number | null>(null);
  // Where the list was opened from. It stays there while the pointer is inside it, so rows don't slide away.
  const [anchor, setAnchor] = useState(0);
  const [inside, setInside] = useState(false);
  const [keyed, setKeyed] = useState(false);
  const [settled, setSettled] = useState<string | null>(null);
  const root = useRef<HTMLElement>(null);
  const strip = useRef<HTMLUListElement>(null);
  const list = useRef<HTMLDivElement>(null);
  const pointerY = useRef<number | null>(null);
  const touch = useRef(false);
  const open = at !== null;

  const clamp = (i: number) => Math.min(pages.length - 1, Math.max(0, i));
  const close = () => {
    pointerY.current = null;
    setKeyed(false);
    setAt(null);
  };
  /** Picks from the ruler, which brings the list along. */
  const magnify = (i: number) => {
    pointerY.current = null;
    setInside(false);
    setAnchor(clamp(i));
    setAt(clamp(i));
  };
  const magnifyAt = (y: number) => {
    const box = strip.current!.getBoundingClientRect();
    setKeyed(false);
    magnify(Math.floor(((y - box.top) / box.height) * pages.length));
  };
  /** Picks inside the list: the row under the pointer, whether the pointer or the list moved. */
  const pick = () => {
    if (!list.current || pointerY.current === null) return;
    const y = list.current.scrollTop + pointerY.current - list.current.getBoundingClientRect().top;
    setAt(clamp(Math.floor(y / ROW) - (few ? 0 : SIDE)));
  };

  // The row sits level with its tick, even where the list is held on screen, so moving across keeps it.
  useLayoutEffect(() => {
    if (!open || few || !list.current) return;
    const box = strip.current!.getBoundingClientRect();
    const tick = box.top + ((anchor + 0.5) / pages.length) * box.height;
    list.current.scrollTop = (SIDE + anchor + 0.5) * ROW - (tick - list.current.getBoundingClientRect().top);
  }, [open, few, anchor, pages.length]);

  // The look waits until the pointer rests, so a sweep down the ruler doesn't flash through fifty.
  const picked = at === null ? null : pages[at];
  useEffect(() => {
    if (!picked) return;
    const id = setTimeout(() => {
      setSettled(picked.slug);
      router.prefetch(picked.url);
    }, 90);
    return () => clearTimeout(id);
  }, [picked, router]);

  // A finger has nowhere to leave to, so a tap elsewhere closes the list.
  useEffect(() => {
    if (!open) return;
    const away = (event: PointerEvent) => {
      if (!root.current?.contains(event.target as Node)) close();
    };
    document.addEventListener("pointerdown", away);
    return () => document.removeEventListener("pointerdown", away);
  }, [open]);

  const onKeyDown = (event: KeyboardEvent) => {
    const from = at ?? Math.max(0, active);
    const opening = pages.flatMap((page, i) => (page.opens ? [i] : []));
    const to = {
      ArrowDown: from + 1,
      ArrowUp: from - 1,
      Home: 0,
      End: pages.length - 1,
      PageDown: opening.find((i) => i > from) ?? pages.length - 1,
      PageUp: opening.findLast((i) => i < from) ?? 0,
    }[event.key];
    if (event.key === "Escape") close();
    if (to === undefined) return;
    event.preventDefault();
    setKeyed(true);
    magnify(to);
    strip.current!.querySelectorAll("a")[clamp(to)].focus({ preventScroll: true });
  };

  return (
    <nav
      ref={root}
      aria-label="Docs"
      className="relative my-3 min-h-0 w-full flex-1"
      onPointerLeave={(event) => {
        if (event.pointerType === "mouse" && !keyed) close();
      }}
    >
      <ul
        ref={strip}
        onPointerDown={(event) => {
          touch.current = event.pointerType !== "mouse";
          if (touch.current) magnifyAt(event.clientY);
        }}
        onPointerMove={(event) => magnifyAt(event.clientY)}
        onKeyDown={onKeyDown}
        onFocus={(event) => {
          if (!event.target.matches(":focus-visible")) return;
          setKeyed(true);
          magnify([...strip.current!.querySelectorAll<Element>("a")].indexOf(event.target));
        }}
        onBlur={(event) => {
          if (keyed && !event.currentTarget.contains(event.relatedTarget)) close();
        }}
        style={few ? { maxHeight: pages.length * ROW } : undefined}
        className="flex h-full touch-none flex-col rounded-lg outline-1 -outline-offset-1 outline-transparent has-focus-visible:ring-2 has-focus-visible:ring-ring/20 has-focus-visible:outline-ring"
      >
        {pages.map((page, i) => {
          const gap = at === null ? Infinity : Math.abs(i - at);
          const rest = page.opens ? 22 : 9;
          const width = Math.max(rest, i === active ? 28 : 0, gap < 9 ? 9 + 27 * Math.exp(-(gap * gap) / 14) : 0);
          return (
            <li key={page.url} className="flex min-h-0 flex-1">
              <Link
                href={page.url}
                // Two hundred links are in view at once. The one picked is fetched when the pointer rests on it.
                prefetch={false}
                draggable={false}
                tabIndex={i === (at ?? Math.max(0, active)) ? 0 : -1}
                aria-current={i === active ? "page" : undefined}
                onClick={(event) => {
                  // A tick is far smaller than a finger, so a tap opens the list and the list opens the page.
                  if (touch.current && event.detail > 0) event.preventDefault();
                  else if (opensHere(event)) close();
                }}
                className="relative flex w-full items-center ps-3.5 outline-none"
              >
                <span className="sr-only">{page.name}</span>
                <span
                  aria-hidden
                  style={{ transform: `scaleX(${(width / 36).toFixed(3)})` }}
                  className={cn(
                    "h-[1.5px] w-9 origin-left transition-transform duration-100 ease-out motion-reduce:transition-none",
                    i === active ? "h-[2px] bg-brand" : gap === 0 ? "bg-foreground" : gap < 4 || page.opens ? "bg-foreground/60" : "bg-foreground/25",
                  )}
                />
              </Link>
            </li>
          );
        })}
      </ul>

      {picked && at !== null && (
        // The ticks are the links to assistive technology. This is the same pages again, for the eye and the pointer.
        <div
          aria-hidden
          style={few ? undefined : { top: `clamp(${(SIDE + 0.5) * ROW - 90}px, ${(((anchor + 0.5) / pages.length) * 100).toFixed(2)}%, calc(100% - ${(SIDE + 0.5) * ROW - 60}px))` }}
          className={cn("pointer-events-none absolute start-full top-0 z-50 flex animate-fd-fade-in items-center gap-3", !few && "-translate-y-1/2")}
        >
          {/* The padding bridges the gap to the ruler, so crossing it doesn't close the list. */}
          <div className="pointer-events-auto ps-2">
            <div
              ref={list}
              data-slot="docs-ruler-list"
              // Keeps the focus, and the keyboard's place, on the ruler.
              onMouseDown={(event) => event.preventDefault()}
              onPointerDown={() => setInside(true)}
              onPointerMove={(event) => {
                if (event.pointerType !== "mouse") return;
                pointerY.current = event.clientY;
                setKeyed(false);
                setInside(true);
                pick();
              }}
              onScroll={pick}
              style={{ height: Math.min(ROWS, pages.length) * ROW }}
              className={cn("w-76 overflow-y-auto overscroll-contain rounded-2xl [scrollbar-width:none]", card)}
            >
              {/* Room above and below lets the first and last pages reach the middle. */}
              <div className="relative" style={{ paddingBlock: few ? 0 : SIDE * ROW }}>
                <span className="absolute inset-x-1.5 rounded-lg bg-accent" style={{ top: (at + (few ? 0 : SIDE)) * ROW, height: ROW }} />
                {pages.map((page, i) => (
                  <Link
                    key={page.url}
                    href={page.url}
                    prefetch={false}
                    tabIndex={-1}
                    onClick={(event) => opensHere(event) && close()}
                    style={{ height: ROW, opacity: inside || few ? 1 : Math.max(0.2, 1 - Math.abs(i - at) * 0.13) }}
                    className={cn("relative flex items-center justify-between gap-3 px-4 text-sm whitespace-nowrap transition-opacity duration-150 ease-out", i === at ? "font-medium text-foreground" : "text-muted-foreground")}
                  >
                    <span className="flex shrink-0 items-center gap-2">
                      {i === active && <span className="size-1.5 rounded-[2px] bg-brand" />}
                      {page.name}
                    </span>
                    {(page.opens || i === at) && <span className="truncate text-xs font-normal text-muted-foreground">{page.section}</span>}
                  </Link>
                ))}
              </div>
            </div>
          </div>
          {settled && <PageLook key={settled} slug={settled} />}
        </div>
      )}
    </nav>
  );
}
