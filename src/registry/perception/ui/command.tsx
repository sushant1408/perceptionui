"use client";

import { SearchIcon } from "lucide-react";
import {
  type ComponentProps,
  createContext,
  isValidElement,
  type KeyboardEvent,
  type ReactNode,
  type RefObject,
  useCallback,
  useContext,
  useId,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { cn } from "@/registry/perception/lib/utils";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/registry/perception/ui/dialog";
import { Kbd } from "@/registry/perception/ui/kbd";

type CommandState = {
  search: string;
  setSearch: (search: string) => void;
  filter: boolean;
  label: string;
  listId: string;
  listRef: RefObject<HTMLDivElement | null>;
  active: string | null;
  setActive: (id: string | null) => void;
  count: number;
  register: () => () => void;
};

const CommandContext = createContext<CommandState | null>(null);
const GroupContext = createContext<{ register: () => () => void } | null>(null);

function useCommand(part: string) {
  const state = useContext(CommandContext);
  if (!state) throw new Error(`${part} must be inside a Command.`);
  return state;
}

/** Lower case, accents dropped, so "cafe" finds "Café". */
const normalize = (text: string) => text.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();

/** The text a node shows, to filter on when an item has no `value`. */
function textOf(node: ReactNode): string {
  if (typeof node === "string" || typeof node === "number") return String(node);
  if (Array.isArray(node)) return node.map(textOf).join(" ");
  if (isValidElement<{ children?: ReactNode }>(node)) return node.type === CommandShortcut ? "" : textOf(node.props.children);
  return "";
}

/** Every word of the search appears somewhere in the item's text or keywords. */
function matches(search: string, haystack: string[]) {
  const text = normalize(haystack.join(" "));
  return normalize(search).split(/\s+/).filter(Boolean).every((word) => text.includes(word));
}

/** Scrolls the list, and only the list, so a keyboard-highlighted item is fully shown. */
function keepInView(list: HTMLElement | null, item: HTMLElement) {
  if (!list) return;
  const box = list.getBoundingClientRect();
  const rect = item.getBoundingClientRect();
  if (rect.top < box.top) list.scrollTop -= box.top - rect.top + 4;
  else if (rect.bottom > box.bottom) list.scrollTop += rect.bottom - box.bottom + 4;
}

const enabledItems = (list: HTMLElement | null) =>
  list ? [...list.querySelectorAll<HTMLElement>("[data-slot=command-item]:not([data-disabled])")] : [];

/** A counter that items add themselves to while they're shown. */
function useCounter() {
  const [count, setCount] = useState(0);
  const register = useCallback(() => {
    setCount((n) => n + 1);
    return () => setCount((n) => n - 1);
  }, []);
  return [count, register] as const;
}

export interface CommandOwnProps {
  /**
   * Filter items by what's typed. Turn it off to filter them yourself, for example on a server.
   * @defaultValue true
   */
  filter?: boolean;
  /**
   * The name a screen reader gives the search field and list.
   * @defaultValue "Command menu"
   */
  label?: string;
  /**
   * Called when the highlight moves to another item, by keyboard, pointer or a changed list, with that item's
   * `value` (its text when it has none). Called with `null` when no item is shown. Use it to show more about
   * the highlighted item beside the list.
   */
  onHighlightChange?: (value: string | null) => void;
}

/**
 * A search field over a list of commands. Typing filters the list; the arrows move the highlight
 * while focus stays in the field, and Enter runs the highlighted item.
 */
function Command({
  filter = true,
  label = "Command menu",
  onHighlightChange,
  className,
  children,
  ...props
}: CommandOwnProps & ComponentProps<"div">) {
  const [search, setSearch] = useState("");
  const [active, setActive] = useState<string | null>(null);
  const [count, register] = useCounter();
  const listId = useId();
  const listRef = useRef<HTMLDivElement>(null);

  // Keep a highlight on a shown, enabled item: the first one after each search, or when the
  // highlighted one is filtered out, disabled or swapped for another. The list scrolls back to
  // its top with it, so the new highlight and its group heading are in view. It checks after
  // every render because items can change without their number changing.
  const lastSearch = useRef(search);
  // eslint-disable-next-line react-hooks/exhaustive-deps -- on purpose; setActive only runs when the highlight is invalid
  useLayoutEffect(() => {
    const items = enabledItems(listRef.current);
    const searched = lastSearch.current !== search;
    lastSearch.current = search;
    if (searched || !items.some((item) => item.id === active)) {
      const first = items[0]?.id ?? null;
      if (first !== active) setActive(first);
      if (listRef.current) listRef.current.scrollTop = 0;
    }
  });

  // Reports the highlighted item's value whenever it changes. Checked after every render, since an item can
  // keep its place in the list while its value changes.
  const reported = useRef<string | null | undefined>(undefined);
  useLayoutEffect(() => {
    const value = active ? (document.getElementById(active)?.getAttribute("data-value") ?? null) : null;
    // Items are shown but the highlight hasn't landed yet: it will on the next render.
    if (value === null && enabledItems(listRef.current).length > 0) return;
    if (value === reported.current) return;
    reported.current = value;
    onHighlightChange?.(value);
  });

  const state = useMemo(
    () => ({ search, setSearch, filter, label, listId, listRef, active, setActive, count, register }),
    [search, filter, label, listId, active, count, register],
  );

  return (
    <CommandContext.Provider value={state}>
      <div
        data-slot="command"
        className={cn("flex w-full flex-col overflow-hidden rounded-xl border border-border bg-popover text-popover-foreground", className)}
        {...props}
      >
        {children}
      </div>
    </CommandContext.Provider>
  );
}

export interface CommandInputOwnProps {
  /** The search text, when you control it, for example to filter on a server with `filter={false}`. */
  value?: string;
  /** Called with the new search text as it's typed. */
  onValueChange?: (value: string) => void;
}

/** The search field. Focus stays here while the arrows move through the list. */
function CommandInput({
  value,
  onValueChange,
  onChange,
  className,
  onKeyDown,
  "aria-label": ariaLabel,
  ...props
}: CommandInputOwnProps & Omit<ComponentProps<"input">, "value">) {
  const { search, setSearch, label, listId, listRef, active, setActive } = useCommand("CommandInput");

  // A controlled value drives the search, so Empty, groups and the highlight follow it.
  useLayoutEffect(() => {
    if (value !== undefined) setSearch(value);
  }, [value, setSearch]);

  const move = (event: KeyboardEvent<HTMLInputElement>) => {
    onKeyDown?.(event);
    if (event.defaultPrevented || event.nativeEvent.isComposing) return;
    const items = enabledItems(listRef.current);
    if (!items.length) return;
    const index = items.findIndex((item) => item.id === active);
    const go = (next: number) => {
      event.preventDefault();
      const item = items[(next + items.length) % items.length];
      setActive(item.id);
      // The first item scrolls the list to its top, so its group heading shows too.
      if (item === items[0] && listRef.current) listRef.current.scrollTop = 0;
      else keepInView(listRef.current, item);
    };
    if (event.key === "ArrowDown") go(index + 1);
    else if (event.key === "ArrowUp") go(index < 0 ? -1 : index - 1);
    else if (event.key === "Home") go(0);
    else if (event.key === "End") go(-1);
    else if (event.key === "Enter" && index >= 0) {
      event.preventDefault();
      items[index].click();
    }
  };

  return (
    <div data-slot="command-input-wrapper" className="flex h-10 shrink-0 items-center gap-2 border-b border-border px-3 pointer-coarse:h-12">
      <SearchIcon aria-hidden className="size-4 shrink-0 text-muted-foreground" />
      <input
        data-slot="command-input"
        role="combobox"
        aria-expanded
        aria-controls={listId}
        aria-autocomplete="list"
        aria-activedescendant={active ?? undefined}
        aria-label={ariaLabel ?? label}
        autoComplete="off"
        autoCorrect="off"
        spellCheck={false}
        value={value ?? search}
        onChange={(event) => {
          onChange?.(event);
          onValueChange?.(event.target.value);
          setSearch(event.target.value);
        }}
        onKeyDown={move}
        className={cn(
          "h-full w-full min-w-0 bg-transparent text-sm outline-none placeholder:text-muted-foreground disabled:cursor-not-allowed disabled:opacity-50 pointer-coarse:text-base",
          className,
        )}
        {...props}
      />
    </div>
  );
}

/** The scrolling list of items, up to 300px tall. */
function CommandList({ className, ...props }: ComponentProps<"div">) {
  const { listId, listRef, label } = useCommand("CommandList");
  return (
    <div
      ref={listRef}
      id={listId}
      role="listbox"
      aria-label={label}
      data-slot="command-list"
      className={cn("max-h-75 scroll-py-1 overflow-x-hidden overflow-y-auto overscroll-contain p-1", className)}
      {...props}
    />
  );
}

/** Shown when a search matches nothing. */
function CommandEmpty({ className, ...props }: ComponentProps<"div">) {
  const { search, count } = useCommand("CommandEmpty");
  if (!search.trim() || count > 0) return null;
  return <div data-slot="command-empty" className={cn("px-3 py-6 text-center text-sm text-balance text-muted-foreground", className)} {...props} />;
}

export interface CommandGroupOwnProps {
  /** The group's heading, shown above its items and read out with them. */
  heading?: ReactNode;
}

/** Items that belong together, under a heading. It hides while a search matches none of them. */
function CommandGroup({ heading, className, children, ...props }: CommandGroupOwnProps & ComponentProps<"div">) {
  const { search } = useCommand("CommandGroup");
  const [count, register] = useCounter();
  const headingId = useId();
  const group = useMemo(() => ({ register }), [register]);

  return (
    <GroupContext.Provider value={group}>
      <div
        role="group"
        aria-labelledby={heading ? headingId : undefined}
        data-slot="command-group"
        hidden={search.trim() !== "" && count === 0}
        className={cn("overflow-hidden", className)}
        {...props}
      >
        {heading && (
          <div id={headingId} data-slot="command-group-heading" className="px-2 py-1.5 text-xs text-muted-foreground">
            {heading}
          </div>
        )}
        {children}
      </div>
    </GroupContext.Provider>
  );
}

const item = cn(
  "relative flex h-8 w-full cursor-default items-center gap-2 rounded-lg px-2 text-sm whitespace-nowrap outline-none select-none pointer-coarse:h-11 pointer-coarse:text-base",
  "data-highlighted:bg-accent data-highlighted:text-accent-foreground data-disabled:pointer-events-none data-disabled:opacity-50",
  "[&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4 [&_svg:not([class*='text-'])]:text-muted-foreground",
);

export interface CommandItemOwnProps {
  /** The text to filter on. Defaults to the item's own text. */
  value?: string;
  /** More words that should find this item, like "account" for Billing. */
  keywords?: string[];
  /** Runs when the item is chosen with Enter or a click, with its `value`. */
  onSelect?: (value: string) => void;
  /**
   * Shown but can't be highlighted or chosen.
   * @defaultValue false
   */
  disabled?: boolean;
}

/** One command. It hides when the search doesn't match its text or keywords. */
function CommandItem({
  value,
  keywords,
  onSelect,
  disabled = false,
  className,
  children,
  onClick,
  ...props
}: CommandItemOwnProps & Omit<ComponentProps<"div">, "onSelect">) {
  const { search, filter, active, setActive, register } = useCommand("CommandItem");
  const group = useContext(GroupContext);
  const id = useId();
  const text = value ?? textOf(children).trim();
  const shown = !filter || matches(search, [text, ...(keywords ?? [])]);

  useLayoutEffect(() => {
    if (!shown) return;
    const leave = register();
    const leaveGroup = group?.register();
    return () => {
      leave();
      leaveGroup?.();
    };
  }, [shown, register, group]);

  if (!shown) return null;
  const highlighted = active === id;

  return (
    <div
      id={id}
      role="option"
      aria-selected={highlighted}
      aria-disabled={disabled || undefined}
      data-slot="command-item"
      data-value={text}
      data-highlighted={highlighted ? "" : undefined}
      data-disabled={disabled ? "" : undefined}
      // Keeps focus in the search field when an item is clicked.
      onMouseDown={(event) => event.preventDefault()}
      onPointerMove={() => {
        if (!disabled && !highlighted) setActive(id);
      }}
      onClick={(event) => {
        onClick?.(event);
        if (!disabled && !event.defaultPrevented) onSelect?.(text);
      }}
      className={cn(item, className)}
      {...props}
    >
      {children}
    </div>
  );
}

/** A line between groups. It hides while searching. */
function CommandSeparator({ className, ...props }: ComponentProps<"div">) {
  const { search } = useCommand("CommandSeparator");
  if (search.trim()) return null;
  return <div role="separator" data-slot="command-separator" className={cn("-mx-1 my-1 h-px bg-border", className)} {...props} />;
}

/** The keyboard shortcut for an item, at its end, in a key cap. */
function CommandShortcut({ className, children, ...props }: ComponentProps<"span">) {
  return (
    <span data-slot="command-shortcut" className={cn("ml-auto pl-4", className)} {...props}>
      <Kbd>{children}</Kbd>
    </span>
  );
}

export interface CommandDialogOwnProps {
  /**
   * The dialog's name, read by screen readers. It isn't shown.
   * @defaultValue "Command palette"
   */
  title?: string;
  /**
   * What the dialog is for, read by screen readers. It isn't shown.
   * @defaultValue "Search for a command to run..."
   */
  description?: string;
  /**
   * Width of the dialog: 24rem, 28rem, 36rem, or 52rem for `xl`, wide enough for a list with a panel beside it.
   * @remarks `"sm" | "default" | "lg" | "xl"`
   * @defaultValue "default"
   */
  size?: "sm" | "default" | "lg" | "xl";
}

/** A Command in a Dialog, for a palette opened with a shortcut like Cmd+K. Put a Command inside. */
function CommandDialog({
  title = "Command palette",
  description = "Search for a command to run...",
  size = "default",
  children,
  ...props
}: CommandDialogOwnProps & Omit<ComponentProps<typeof Dialog>, "children"> & { children?: ReactNode }) {
  return (
    <Dialog {...props}>
      <DialogContent
        size={size === "xl" ? "lg" : size}
        className={size === "xl" ? "w-[min(52rem,calc(100vw-2rem))]" : undefined}
        showCloseButton={false}
      >
        <DialogHeader className="sr-only">
          <DialogTitle>{title}</DialogTitle>
          <DialogDescription>{description}</DialogDescription>
        </DialogHeader>
        <div data-slot="command-dialog" className="-m-6 pointer-coarse:-m-5 [&_[data-slot=command]]:rounded-none [&_[data-slot=command]]:border-0">
          {children}
        </div>
      </DialogContent>
    </Dialog>
  );
}

export {
  Command,
  CommandDialog,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
  CommandSeparator,
  CommandShortcut,
};
