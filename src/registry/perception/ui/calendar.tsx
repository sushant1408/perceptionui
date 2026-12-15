"use client";

import { ChevronDown, ChevronLeft, ChevronRight, ChevronUp } from "lucide-react";
import {
  createContext,
  use,
  useEffect,
  useRef,
  useSyncExternalStore,
  type ChangeEvent,
  type ComponentProps,
} from "react";
import {
  DayPicker,
  labelDayButton,
  labelGridcell,
  type ChevronProps,
  type DayButtonProps,
  type DayProps,
  type DropdownProps,
  type RootProps,
  type WeekNumberProps,
} from "react-day-picker";
import { cn } from "@/registry/perception/lib/utils";
import { buttonVariants, type ButtonProps } from "@/registry/perception/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/registry/perception/ui/select";

export interface CalendarOwnProps {
  /**
   * The look of the previous and next month buttons.
   * @remarks `ButtonProps["variant"]`
   * @defaultValue "ghost"
   */
  buttonVariant?: ButtonProps["variant"];
}

/**
 * `live`: whether the calendar may mark today. The server can't know the visitor's date, so until
 * the page is live no day is marked, unless `today` is pinned. `holding`: no month is pinned and the
 * page isn't live yet, so the grid only holds its space.
 */
const LiveContext = createContext({ live: true, holding: false });

const noop = () => () => {};
let cachedToday: Date | undefined;
/** The start of today, the same object until the date changes. */
function readToday() {
  const now = new Date();
  if (cachedToday?.toDateString() !== now.toDateString()) {
    cachedToday = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  }
  return cachedToday;
}
/**
 * Today in the browser; undefined on the server and while hydrating. The clock is never read on
 * the server, which can't know the visitor's date (and Next.js won't prerender a page that asks).
 */
const useToday = () => useSyncExternalStore(noop, readToday, () => undefined);

const firstOfMonth = (date: Date) => new Date(date.getFullYear(), date.getMonth(), 1);
/** The month an unpinned calendar draws, invisibly, to hold its space until the page is live. */
const holdingMonth = new Date(2026, 5, 1);
const shortMonth = new Intl.DateTimeFormat("en-US", { month: "short" });

/**
 * A month grid for picking a date or a range, built on react-day-picker. Every other DayPicker
 * prop works: `mode`, `selected`, `onSelect`, `disabled`, `numberOfMonths`, `captionLayout`, ...
 */
function Calendar({
  className,
  classNames,
  showOutsideDays = true,
  captionLayout = "label",
  buttonVariant = "ghost",
  formatters,
  components,
  labels,
  today,
  month,
  defaultMonth,
  timeZone,
  ...props
}: CalendarOwnProps & ComponentProps<typeof DayPicker>) {
  const clientToday = useToday();
  const live = clientToday !== undefined || today !== undefined;
  // With no month pinned, the server can't know which month the visitor is in: until the page is
  // live, a fixed month holds the space, invisibly, and the browser then draws the visitor's.
  const holding = !live && month === undefined && defaultMonth === undefined;
  // Before the page is live, DayPicker still needs a date for its weekday row and year range: the
  // first of the shown month stands in, and nothing shows it as today. Once live, a time-zone
  // calendar works out today in its own zone (local midnight can be another day there).
  const shownToday =
    today ?? (live ? (timeZone ? undefined : clientToday) : firstOfMonth(month ?? defaultMonth ?? holdingMonth));
  const nav = cn(buttonVariants({ variant: buttonVariant, size: "icon" }), "pointer-events-auto size-(--cell-size) p-0 aria-disabled:opacity-50");

  return (
    <LiveContext value={{ live, holding }}>
      <DayPicker
        // A fresh grid once the space-holder goes, so it starts on the visitor's month.
        key={holding ? "holding" : "live"}
        showOutsideDays={showOutsideDays}
        captionLayout={captionLayout}
        today={shownToday}
        month={holding ? holdingMonth : month}
        defaultMonth={defaultMonth}
        timeZone={timeZone}
        className={cn("w-fit p-3 [--cell-size:2rem] pointer-coarse:[--cell-size:2.75rem]", className)}
        formatters={{ formatMonthDropdown: (date) => shortMonth.format(date), ...formatters }}
        labels={{
          ...labels,
          labelDayButton: (date, modifiers, options, dateLib) =>
            (labels?.labelDayButton ?? labelDayButton)(date, live ? modifiers : { ...modifiers, today: false }, options, dateLib),
          labelGridcell: (date, modifiers, options, dateLib) =>
            (labels?.labelGridcell ?? labelGridcell)(date, live || !modifiers ? modifiers : { ...modifiers, today: false }, options, dateLib),
        }}
        classNames={{
          months: "relative flex flex-col gap-4 sm:flex-row",
          month: "flex w-full flex-col gap-4",
          // Spans the caption so the buttons sit at its ends, but lets clicks through to the dropdowns under it.
          nav: "pointer-events-none absolute inset-x-0 top-0 flex w-full items-center justify-between gap-1",
          button_previous: nav,
          button_next: nav,
          month_caption: "flex h-(--cell-size) w-full items-center justify-center px-(--cell-size)",
          caption_label: "text-sm font-medium select-none",
          dropdowns: "flex h-(--cell-size) w-full items-center justify-center gap-1.5",
          month_grid: "block w-full [&>thead]:block",
          weeks: "block",
          // Each row is a grid of columns up to --cell-size wide. With room they're full size; in a
          // card on a narrow phone they shrink, staying square, instead of overflowing it.
          weekdays: "grid grid-flow-col auto-cols-[minmax(0,var(--cell-size))]",
          weekday: "min-w-0 text-[0.8rem] font-normal text-muted-foreground select-none",
          week: "mt-1 grid grid-flow-col auto-cols-[minmax(0,var(--cell-size))]",
          week_number_header: "min-w-0 select-none",
          week_number: "flex min-w-0 aspect-square items-center justify-center text-[0.8rem] text-muted-foreground select-none",
          day: "relative min-w-0 aspect-square p-0 text-center select-none",
          range_start: "rounded-l-md bg-primary/15",
          range_middle: "bg-primary/15",
          range_end: "rounded-r-md bg-primary/15",
          today: "",
          outside: "text-muted-foreground",
          disabled: "opacity-50",
          hidden: "invisible",
          ...classNames,
        }}
        components={{
          Root: CalendarRoot,
          Chevron: CalendarChevron,
          Day: CalendarDay,
          DayButton: CalendarDayButton,
          Dropdown: CalendarDropdown,
          WeekNumber: CalendarWeekNumber,
          ...components,
        }}
        {...props}
      />
    </LiveContext>
  );
}

function CalendarRoot({ className, rootRef, ...props }: RootProps) {
  const { holding } = use(LiveContext);
  return (
    <div
      data-slot="calendar"
      ref={rootRef}
      className={cn(className, holding && "invisible")}
      aria-hidden={holding || undefined}
      inert={holding || undefined}
      {...props}
    />
  );
}

function CalendarChevron({ className, orientation }: ChevronProps) {
  const Icon = { left: ChevronLeft, right: ChevronRight, up: ChevronUp, down: ChevronDown }[orientation ?? "down"];
  return <Icon aria-hidden className={cn("size-4", className)} />;
}

/** A day's cell. Drops the today marker until the page is live. */
function CalendarDay({ day, modifiers, ...props }: DayProps) {
  const { live } = use(LiveContext);
  return <td {...props} data-today={live ? (props as Record<string, unknown>)["data-today"] as boolean : undefined} />;
}

const dayButton = cn(
  "relative inline-flex size-full items-center justify-center rounded-md text-sm font-normal tabular-nums select-none",
  "outline-1 -outline-offset-1 outline-transparent transition-[background-color,color,outline-color,box-shadow] duration-150 ease-out focus-visible:outline-ring focus-visible:ring-2 focus-visible:ring-ring/20",
  "hover:bg-muted disabled:pointer-events-none",
  "data-today:inset-ring data-today:inset-ring-foreground/30",
  "data-[selected-single=true]:bg-primary data-[selected-single=true]:text-primary-foreground data-[selected-single=true]:inset-ring-0 data-[selected-single=true]:hover:bg-primary/90",
  "data-[range-start=true]:bg-primary data-[range-start=true]:text-primary-foreground data-[range-start=true]:inset-ring-0 data-[range-start=true]:hover:bg-primary/90",
  "data-[range-end=true]:bg-primary data-[range-end=true]:text-primary-foreground data-[range-end=true]:inset-ring-0 data-[range-end=true]:hover:bg-primary/90",
  // The ends run square into the tinted middle; a one-day range is both, and stays round.
  "data-[range-start=true]:not-data-[range-end=true]:rounded-r-none data-[range-end=true]:not-data-[range-start=true]:rounded-l-none",
  "data-[range-middle=true]:rounded-none data-[range-middle=true]:text-foreground data-[range-middle=true]:hover:bg-primary/15",
);

/** A day's button: Acid when selected, a ring for today, a tint across a range's middle. */
function CalendarDayButton({ className, day, modifiers, ...props }: DayButtonProps) {
  const { live } = use(LiveContext);
  const ref = useRef<HTMLButtonElement>(null);
  // DayPicker moves focus by marking the day focused; the button takes it.
  useEffect(() => {
    if (modifiers.focused) ref.current?.focus();
  }, [modifiers.focused]);
  const inRange = modifiers.range_start || modifiers.range_end || modifiers.range_middle;
  return (
    <button
      ref={ref}
      data-slot="calendar-day-button"
      data-today={(live && modifiers.today) || undefined}
      data-selected-single={(modifiers.selected && !inRange) || undefined}
      data-range-start={modifiers.range_start || undefined}
      data-range-middle={modifiers.range_middle || undefined}
      data-range-end={modifiers.range_end || undefined}
      className={cn(dayButton, className)}
      {...props}
    />
  );
}

/** The month and year dropdowns, as our Select. */
function CalendarDropdown({ options = [], value, onChange, disabled, "aria-label": ariaLabel }: DropdownProps) {
  const items = options.map((option) => ({ value: String(option.value), label: option.label }));
  return (
    <Select
      items={items}
      value={String(value)}
      disabled={disabled}
      onValueChange={(next) => {
        if (next !== null) onChange?.({ target: { value: next } } as ChangeEvent<HTMLSelectElement>);
      }}
    >
      <SelectTrigger size="sm" aria-label={ariaLabel} className="font-medium">
        <SelectValue />
      </SelectTrigger>
      {/* A menu below the dropdown: lined up with the chosen item, a 100-year list stacks far above it. */}
      <SelectContent alignItemWithTrigger={false} className="max-h-72">
        {options.map((option) => (
          <SelectItem key={option.value} value={String(option.value)} disabled={option.disabled}>
            {option.label}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}

function CalendarWeekNumber({ children, week, ...props }: WeekNumberProps) {
  return (
    <th {...props}>{children}</th>
  );
}

export { Calendar, CalendarDayButton };
