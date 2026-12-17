"use client";

import { ChevronRight } from "lucide-react";
import {
  Children,
  type ComponentProps,
  createContext,
  type CSSProperties,
  isValidElement,
  type KeyboardEvent,
  type ReactNode,
  useCallback,
  useContext,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { cn } from "@/registry/perception/lib/utils";
import { Checkbox } from "@/registry/perception/ui/checkbox";

type CheckState = boolean | "mixed";

export interface TreeOwnProps {
  /**
   * `single` selects one item; `multiple` gives every row a checkbox, where checking a branch
   * checks everything inside it.
   * @remarks `"none" | "single" | "multiple"`
   * @defaultValue "none"
   */
  selectionMode?: "none" | "single" | "multiple";
  /**
   * The selected item (`single`) or every checked item, branches included (`multiple`).
   * @remarks `string | null` or `string[]`
   */
  value?: string | null | string[];
  /** The starting selection, when the tree manages it. */
  defaultValue?: string | null | string[];
  /** Called with the new selection. */
  onValueChange?: ((value: string | null) => void) | ((value: string[]) => void);
  /** The open branches. */
  expanded?: string[];
  /** The branches open at first, when the tree manages them. */
  defaultExpanded?: string[];
  /** Called with the open branches whenever one opens or closes. Load a lazy branch's children here. */
  onExpandedChange?: (expanded: string[]) => void;
  /**
   * Draws a faint line down each open branch.
   * @defaultValue true
   */
  lines?: boolean;
  /**
   * The icon before each branch, in place of the chevron. On its own it turns a quarter as the branch
   * opens; with `collapseIcon` the two swap instead. `null` hides it, and the space it takes.
   */
  expandIcon?: ReactNode;
  /** Swapped in for `expandIcon` while a branch is open, with a fade and a quarter turn. For a plus and a minus. */
  collapseIcon?: ReactNode;
}

type TreeSelection =
  | { selectionMode?: "none"; value?: never; defaultValue?: never; onValueChange?: never }
  | { selectionMode: "single"; value?: string | null; defaultValue?: string | null; onValueChange?: (value: string | null) => void }
  | { selectionMode: "multiple"; value?: string[]; defaultValue?: string[]; onValueChange?: (value: string[]) => void };

export type TreeProps = TreeSelection &
  Pick<TreeOwnProps, "expanded" | "defaultExpanded" | "onExpandedChange" | "lines" | "expandIcon" | "collapseIcon"> &
  Omit<ComponentProps<"div">, "defaultValue" | "onChange">;

type ItemInfo = { parent: string | null; disabled: boolean; branch: boolean };

type TreeContextValue = {
  mode: "none" | "single" | "multiple";
  selected: string | null;
  isOpen: (value: string) => boolean;
  setOpen: (value: string, open: boolean) => void;
  select: (value: string) => void;
  checkState: (value: string) => CheckState;
  toggleChecked: (value: string) => void;
  register: (value: string, info: ItemInfo) => () => void;
  isTabStop: (value: string) => boolean;
  setActive: (value: string) => void;
  expandIcon?: ReactNode;
  collapseIcon?: ReactNode;
};

const TreeContext = createContext<TreeContextValue | null>(null);
const LevelContext = createContext({ level: 1, parent: null as string | null, position: 1, size: 1 });
const ItemContext = createContext<{ value: string; disabled: boolean } | null>(null);

function useTree() {
  const context = useContext(TreeContext);
  if (!context) throw new Error("TreeItem must be inside a <Tree>.");
  return context;
}

/** A value the caller may control, or the tree keeps itself. */
function useControllable<T>(value: T | undefined, defaultValue: T, onChange?: (value: T) => void) {
  const [inner, setInner] = useState(defaultValue);
  const controlled = value !== undefined;
  const current = controlled ? value : inner;
  const set = useCallback(
    (next: T) => {
      if (!controlled) setInner(next);
      onChange?.(next);
    },
    [controlled, onChange],
  );
  return [current, set] as const;
}

/** Gives each child its level, parent and place among its siblings. */
function levelled(children: ReactNode, level: number, parent: string | null) {
  const items = Children.toArray(children).filter(isValidElement);
  return items.map((child, index) => (
    <LevelContext.Provider key={child.key ?? index} value={{ level, parent, position: index + 1, size: items.length }}>
      {child}
    </LevelContext.Provider>
  ));
}

/** Rows a person can reach right now: not inside a closed branch. */
const visibleRows = (root: HTMLElement) =>
  [...root.querySelectorAll<HTMLElement>("[role=treeitem]")].filter((row) => !row.closest("[inert]"));
const enabled = (row: HTMLElement) => row.getAttribute("aria-disabled") !== "true";
const levelOf = (row: HTMLElement) => Number(row.getAttribute("aria-level"));

/**
 * A hierarchy you open, close and select in, such as files and folders. Built on the WAI-ARIA tree
 * pattern: one row is in the tab order, and the arrow keys move through the rest. Give it an `aria-label`.
 */
function Tree({
  selectionMode = "none",
  value,
  defaultValue,
  onValueChange,
  expanded,
  defaultExpanded = [],
  onExpandedChange,
  lines = true,
  expandIcon,
  collapseIcon,
  className,
  children,
  onKeyDown,
  ...props
}: TreeProps) {
  const root = useRef<HTMLDivElement>(null);
  const [items, setItems] = useState(() => new Map<string, ItemInfo>());
  const [active, setActive] = useState<string | null>(null);
  const typed = useRef({ text: "", at: 0 });

  const [open, setOpenList] = useControllable(expanded, defaultExpanded, onExpandedChange);
  const [selected, setSelected] = useControllable<string | null>(
    selectionMode === "single" ? (value as string | null | undefined) : undefined,
    selectionMode === "single" ? ((defaultValue as string | null | undefined) ?? null) : null,
    selectionMode === "single" ? (onValueChange as ((value: string | null) => void) | undefined) : undefined,
  );
  const [checked, setChecked] = useControllable<string[]>(
    selectionMode === "multiple" ? (value as string[] | undefined) : undefined,
    selectionMode === "multiple" ? ((defaultValue as string[] | undefined) ?? []) : [],
    selectionMode === "multiple" ? (onValueChange as ((value: string[]) => void) | undefined) : undefined,
  );

  const register = useCallback((item: string, info: ItemInfo) => {
    setItems((known) => new Map(known).set(item, info));
    return () =>
      setItems((known) => {
        const next = new Map(known);
        next.delete(item);
        return next;
      });
  }, []);

  // Everything inside each branch, from the items that have registered themselves.
  const descendants = useMemo(() => {
    const childrenOf = new Map<string | null, string[]>();
    for (const [item, info] of items) {
      childrenOf.set(info.parent, [...(childrenOf.get(info.parent) ?? []), item]);
    }
    return (item: string) => {
      const out: string[] = [];
      const walk = (parent: string) => {
        for (const child of childrenOf.get(parent) ?? []) {
          out.push(child);
          walk(child);
        }
      };
      walk(item);
      return out.filter((child) => !items.get(child)?.disabled);
    };
  }, [items]);

  const checkedSet = useMemo(() => new Set(checked), [checked]);
  const checkState = useCallback(
    (item: string): CheckState => {
      const inside = descendants(item);
      if (inside.length === 0) return checkedSet.has(item);
      const count = inside.filter((child) => checkedSet.has(child)).length;
      return count === inside.length ? true : count === 0 ? false : "mixed";
    },
    [descendants, checkedSet],
  );

  const toggleChecked = useCallback(
    (item: string) => {
      if (items.get(item)?.disabled) return;
      const next = new Set(checkedSet);
      const on = checkState(item) !== true;
      for (const target of [item, ...descendants(item)]) {
        if (on) next.add(target);
        else next.delete(target);
      }
      // A branch is checked exactly when everything inside it is.
      for (let parent = items.get(item)?.parent ?? null; parent !== null; parent = items.get(parent)?.parent ?? null) {
        const inside = descendants(parent);
        if (inside.length > 0 && inside.every((child) => next.has(child))) next.add(parent);
        else next.delete(parent);
      }
      setChecked([...next]);
    },
    [items, checkedSet, checkState, descendants, setChecked],
  );

  const openSet = useMemo(() => new Set(open), [open]);
  const setOpen = useCallback(
    (item: string, on: boolean) => {
      if (openSet.has(item) === on) return;
      setOpenList(on ? [...open, item] : open.filter((other) => other !== item));
    },
    [open, openSet, setOpenList],
  );

  const select = useCallback(
    (item: string) => {
      if (items.get(item)?.disabled) return;
      if (selectionMode === "single") setSelected(item);
      else if (selectionMode === "multiple") toggleChecked(item);
    },
    [items, selectionMode, setSelected, toggleChecked],
  );

  // The tab stop: the row last focused, else the selected one, else the first, but always a row a
  // person can reach, so a selection inside a closed branch doesn't take Tab with it.
  const preferred = active ?? (selectionMode === "single" ? selected : null);
  const [stop, setStop] = useState<string | null>(preferred);
  const isTabStop = useCallback((item: string) => item === stop, [stop]);

  useLayoutEffect(() => {
    const rows = visibleRows(root.current!).filter(enabled);
    const reachable = rows.some((row) => row.dataset.value === preferred) ? preferred : (rows[0]?.dataset.value ?? null);
    // Reads which rows are visible after branches open, close or register; React skips an unchanged update.
    setStop(reachable);
  }, [preferred, open, items]);

  const focusRow = (row: HTMLElement | undefined) => {
    if (!row) return;
    row.focus();
    setActive(row.dataset.value ?? null);
  };

  const handleKey = (event: KeyboardEvent<HTMLDivElement>) => {
    onKeyDown?.(event);
    if (event.defaultPrevented) return;
    const row = (event.target as HTMLElement).closest<HTMLElement>("[role=treeitem]");
    if (!row || !root.current?.contains(row)) return;
    const rows = visibleRows(root.current).filter(enabled);
    const index = rows.indexOf(row);
    const item = row.dataset.value!;
    const branch = row.hasAttribute("aria-expanded");
    const isOpen = row.getAttribute("aria-expanded") === "true";
    const rowFor = (target: string | null) => rows.find((candidate) => candidate.dataset.value === target);

    let handled = true;
    switch (event.key) {
      case "ArrowDown":
        focusRow(rows[index + 1]);
        break;
      case "ArrowUp":
        focusRow(rows[index - 1]);
        break;
      case "Home":
        focusRow(rows[0]);
        break;
      case "End":
        focusRow(rows.at(-1));
        break;
      case "ArrowRight":
        if (branch && !isOpen) setOpen(item, true);
        else if (branch && rows[index + 1] && levelOf(rows[index + 1]) > levelOf(row)) focusRow(rows[index + 1]);
        break;
      case "ArrowLeft":
        if (branch && isOpen) setOpen(item, false);
        else focusRow(rowFor(items.get(item)?.parent ?? null));
        break;
      case "Enter":
      case " ":
        if (selectionMode === "none") {
          if (branch) setOpen(item, !isOpen);
        } else select(item);
        break;
      case "*": {
        const parent = items.get(item)?.parent ?? null;
        const siblings = [...items].filter(([, info]) => info.parent === parent && info.branch).map(([sibling]) => sibling);
        setOpenList([...new Set([...open, ...siblings])]);
        break;
      }
      default: {
        if (event.key.length !== 1 || event.metaKey || event.ctrlKey || event.altKey) {
          handled = false;
          break;
        }
        // Typing jumps to the next row whose label starts with what has been typed in the last half second.
        const fresh = event.timeStamp - typed.current.at > 500;
        typed.current = { text: fresh ? event.key : typed.current.text + event.key, at: event.timeStamp };
        const query = typed.current.text.toLowerCase();
        const start = fresh ? index + 1 : index;
        const order = [...rows.slice(start), ...rows.slice(0, start)];
        const match = order.find((candidate) =>
          (candidate.querySelector("[data-slot=tree-item-label]")?.textContent ?? "").toLowerCase().startsWith(query),
        );
        focusRow(match);
      }
    }
    if (handled) {
      event.preventDefault();
      event.stopPropagation();
    }
  };

  const context = useMemo<TreeContextValue>(
    () => ({
      mode: selectionMode,
      selected,
      isOpen: (item) => openSet.has(item),
      setOpen,
      select,
      checkState,
      toggleChecked,
      register,
      isTabStop,
      setActive,
      expandIcon,
      collapseIcon,
    }),
    [selectionMode, selected, openSet, setOpen, select, checkState, toggleChecked, register, isTabStop, expandIcon, collapseIcon],
  );

  return (
    <TreeContext.Provider value={context}>
      <div
        ref={root}
        role="tree"
        data-slot="tree"
        data-lines={lines ? undefined : "false"}
        aria-multiselectable={selectionMode === "multiple" || undefined}
        onKeyDown={handleKey}
        className={cn("group/tree flex flex-col", className)}
        {...props}
      >
        {levelled(children, 1, null)}
      </div>
    </TreeContext.Provider>
  );
}

export interface TreeItemOwnProps {
  /** A unique value: what selection, checking and `expanded` refer to. */
  value: string;
  /** The row's text. */
  label: ReactNode;
  /** An icon before the label, or a function of whether the branch is open. */
  icon?: ReactNode | ((state: { expanded: boolean }) => ReactNode);
  /** Can't be selected, checked or focused. */
  disabled?: boolean;
  /** Makes it a branch before its children exist, for children you load when it opens. */
  branch?: boolean;
  /**
   * What an open branch with no children shows.
   * @defaultValue "Empty"
   */
  empty?: ReactNode;
  /** This branch's own icon in place of the tree's `expandIcon`. `null` hides it but keeps its space. */
  expandIcon?: ReactNode;
  /** This branch's own `collapseIcon`. */
  collapseIcon?: ReactNode;
}

/** The quarter turn of a branch's icon, out of the Glide ease. */
const turn = "transition-[rotate] duration-300 ease-[cubic-bezier(0.32,0.72,0,1)] motion-reduce:transition-none";
/** The expand and collapse icons swapping in place. */
const swap = "absolute inset-0 flex items-center justify-center transition-[opacity,rotate] duration-300 ease-[cubic-bezier(0.32,0.72,0,1)] motion-reduce:transition-none";

/** One row. Nested `TreeItem` children make it a branch that opens and closes. */
function TreeItem({
  value,
  label,
  icon,
  disabled = false,
  branch,
  empty = "Empty",
  expandIcon: ownExpandIcon,
  collapseIcon: ownCollapseIcon,
  className,
  children,
  onClick,
  onFocus,
  ...props
}: TreeItemOwnProps & Omit<ComponentProps<"div">, "children"> & { children?: ReactNode }) {
  const tree = useTree();
  const { level, parent, position, size } = useContext(LevelContext);
  const hasChildren = Children.toArray(children).some(isValidElement);
  const isBranch = Boolean(branch) || hasChildren;
  const open = isBranch && tree.isOpen(value);
  const checkState = tree.mode === "multiple" ? tree.checkState(value) : undefined;
  const { register } = tree;
  // The tree hiding its icons drops their space too, so every row lines up at the edge.
  const noIconSpace = tree.expandIcon === null;
  const expandIcon = ownExpandIcon !== undefined ? ownExpandIcon : tree.expandIcon;
  const collapseIcon = ownCollapseIcon !== undefined ? ownCollapseIcon : tree.collapseIcon;

  useLayoutEffect(() => register(value, { parent, disabled, branch: isBranch }), [register, value, parent, disabled, isBranch]);

  return (
    <ItemContext.Provider value={{ value, disabled }}>
      <div
        role="treeitem"
        data-slot="tree-item"
        data-value={value}
        aria-level={level}
        aria-posinset={position}
        aria-setsize={size}
        aria-expanded={isBranch ? open : undefined}
        aria-selected={tree.mode === "single" ? tree.selected === value : undefined}
        aria-checked={checkState}
        aria-disabled={disabled || undefined}
        tabIndex={tree.isTabStop(value) ? 0 : -1}
        style={{ "--level": level } as CSSProperties}
        onFocus={(event) => {
          onFocus?.(event);
          if (event.target === event.currentTarget) tree.setActive(value);
        }}
        onClick={(event) => {
          onClick?.(event);
          if (disabled || event.defaultPrevented) return;
          if (tree.mode === "single") tree.select(value);
          if (isBranch) tree.setOpen(value, !open);
          else if (tree.mode === "multiple") tree.toggleChecked(value);
        }}
        className={cn(
          "relative flex h-8 cursor-default items-center gap-1.5 rounded-md ps-[calc((var(--level)-1)*16px+4px)] pe-2 text-sm text-muted-foreground select-none pointer-coarse:h-11",
          "outline-1 -outline-offset-1 outline-transparent transition-[background-color,color,outline-color,box-shadow] duration-150 ease-out",
          "hover:bg-accent/60 hover:text-foreground focus-visible:outline-ring focus-visible:ring-2 focus-visible:ring-ring/20 focus-visible:ring-inset",
          "aria-selected:bg-accent aria-selected:text-foreground aria-disabled:pointer-events-none aria-disabled:opacity-50",
          className,
        )}
        {...props}
      >
        {isBranch && expandIcon !== null ? (
          <span
            data-slot="tree-item-chevron"
            aria-hidden="true"
            onClick={(event) => {
              event.stopPropagation();
              if (!disabled) tree.setOpen(value, !open);
            }}
            className={cn(
              "relative flex size-4 shrink-0 items-center justify-center text-muted-foreground [&_svg:not([class*='size-'])]:size-3.5",
              collapseIcon === undefined && turn,
              collapseIcon === undefined && open && "rotate-90",
            )}
          >
            {collapseIcon === undefined ? (
              (expandIcon ?? <ChevronRight />)
            ) : (
              <>
                <span data-slot="tree-item-expand-icon" className={cn(swap, open ? "rotate-90 opacity-0" : "rotate-0 opacity-100")}>
                  {expandIcon ?? <ChevronRight />}
                </span>
                <span data-slot="tree-item-collapse-icon" className={cn(swap, open ? "rotate-0 opacity-100" : "-rotate-90 opacity-0")}>
                  {collapseIcon}
                </span>
              </>
            )}
          </span>
        ) : noIconSpace ? null : (
          <span data-slot="tree-item-spacer" aria-hidden="true" className="size-4 shrink-0" />
        )}
        {tree.mode === "multiple" && <TreeItemCheckbox />}
        {icon ? (
          <span aria-hidden="true" className="flex shrink-0 items-center [&_svg:not([class*='size-'])]:size-4">
            {typeof icon === "function" ? icon({ expanded: open }) : icon}
          </span>
        ) : null}
        <span data-slot="tree-item-label" className="min-w-0 truncate">
          {label}
        </span>
      </div>
      {isBranch ? (
        <div
          role="none"
          data-slot="tree-group"
          data-state={open ? "open" : "closed"}
          inert={!open || undefined}
          style={{ "--line-x": `calc(${level - 1} * 16px + 12px)` } as CSSProperties}
          className="grid grid-rows-[0fr] transition-[grid-template-rows] duration-300 ease-[cubic-bezier(0.32,0.72,0,1)] data-[state=open]:grid-rows-[1fr] motion-reduce:transition-none"
        >
          <div
            role="none"
            data-slot="tree-group-content"
            className="relative flex min-h-0 flex-col overflow-hidden before:pointer-events-none before:absolute before:inset-y-0 before:start-(--line-x) before:w-px before:bg-foreground/4 group-data-[lines=false]/tree:before:hidden"
          >
            {hasChildren ? (
              levelled(children, level + 1, value)
            ) : (
              <div
                data-slot="tree-empty"
                className="flex h-8 items-center ps-[calc(var(--level)*16px+26px)] text-sm text-muted-foreground/70 italic pointer-coarse:h-11"
                style={{ "--level": level } as CSSProperties}
              >
                {empty}
              </div>
            )}
          </div>
        </div>
      ) : null}
    </ItemContext.Provider>
  );
}

/**
 * The checkbox `TreeItem` renders in `multiple` mode. The row itself carries the checked state for
 * screen readers, so this one stays out of the tab order and the accessibility tree.
 */
function TreeItemCheckbox({ className }: { className?: string }) {
  const tree = useTree();
  const item = useContext(ItemContext);
  if (!item) throw new Error("TreeItemCheckbox must be inside a TreeItem.");
  const state = tree.checkState(item.value);
  return (
    <Checkbox
      tabIndex={-1}
      aria-hidden="true"
      checked={state === true}
      indeterminate={state === "mixed"}
      disabled={item.disabled}
      onClick={(event) => event.stopPropagation()}
      onCheckedChange={() => tree.toggleChecked(item.value)}
      className={cn("size-4", className)}
    />
  );
}

export { Tree, TreeItem, TreeItemCheckbox };
