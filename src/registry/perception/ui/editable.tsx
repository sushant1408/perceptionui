"use client";

import { Check, Pencil, X } from "lucide-react";
import {
  createContext,
  use,
  useId,
  useLayoutEffect,
  useRef,
  useState,
  type ChangeEvent,
  type ComponentProps,
  type FocusEvent,
  type KeyboardEvent,
  type MouseEvent,
} from "react";
import { cn } from "@/registry/perception/lib/utils";
import { Button, type ButtonProps } from "@/registry/perception/ui/button";

export interface EditableOwnProps {
  /** The text, when you control it. */
  value?: string;
  /** The text it starts with. */
  defaultValue?: string;
  /** Called with the new text when an edit is saved. */
  onValueChange?: (value: string) => void;
  /** Called with the text whenever an edit is saved, changed or not. */
  onSubmit?: (value: string) => void;
  /** Called when an edit is cancelled. */
  onCancel?: () => void;
  /** Shown, muted, while the text is empty. */
  placeholder?: string;
  /**
   * What starts editing from the text. Enter and F2 always do, unless it's `"none"`.
   * @remarks `"click" | "dblclick" | "focus" | "none"`
   * @defaultValue "click"
   */
  activationMode?: "click" | "dblclick" | "focus" | "none";
  /**
   * What saves the edit: Enter, leaving the field, or both. Escape always cancels.
   * @remarks `"both" | "enter" | "blur"`
   * @defaultValue "both"
   */
  submitMode?: "both" | "enter" | "blur";
  /**
   * Select the whole text when editing starts.
   * @defaultValue true
   */
  selectOnFocus?: boolean;
  /** An empty edit isn't saved: the field stays open, marked invalid, with `EditableError`. */
  required?: boolean;
  /** The most characters the field takes. */
  maxLength?: number;
  /** Shows the text and never edits it, dimmed. */
  disabled?: boolean;
  /** Shows the text and never edits it. */
  readOnly?: boolean;
}

interface EditableContextValue {
  editing: boolean;
  value: string;
  draft: string;
  invalid: boolean;
  placeholder?: string;
  canEdit: boolean;
  activationMode: NonNullable<EditableOwnProps["activationMode"]>;
  submitMode: NonNullable<EditableOwnProps["submitMode"]>;
  maxLength?: number;
  label: { "aria-label"?: string; "aria-labelledby"?: string };
  errorId: string;
  setField: (element: (HTMLInputElement & HTMLTextAreaElement) | null) => void;
  setPreview: (element: HTMLElement | null) => void;
  /** Set while focus is handed back to the text, so `activationMode="focus"` doesn't reopen it. */
  isReturning: () => boolean;
  setDraft: (draft: string) => void;
  edit: () => void;
  submit: (refocus: boolean) => void;
  cancel: () => void;
}

const EditableContext = createContext<EditableContextValue | null>(null);

/** The editing state, for parts of your own: `{ editing, value, edit, submit, cancel }`. */
function useEditable() {
  const context = use(EditableContext);
  if (!context) throw new Error("Editable parts must be placed within <Editable>.");
  return context;
}

/**
 * Text that turns into a field, then back: inline renaming. Holds the state; put
 * `EditablePreview` and `EditableInput` (or `EditableTextarea`) inside it.
 */
function Editable({
  value: valueProp,
  defaultValue = "",
  onValueChange,
  onSubmit,
  onCancel,
  placeholder,
  activationMode = "click",
  submitMode = "both",
  selectOnFocus = true,
  required,
  maxLength,
  disabled,
  readOnly,
  "aria-label": ariaLabel,
  "aria-labelledby": ariaLabelledby,
  className,
  children,
  onBlur,
  ...props
}: EditableOwnProps & Omit<ComponentProps<"div">, "defaultValue" | "onSubmit">) {
  const [inner, setInner] = useState(defaultValue);
  const value = valueProp ?? inner;
  const [editing, setEditing] = useState(false);
  const [draft, setDraftState] = useState(value);
  const [invalid, setInvalid] = useState(false);
  const errorId = useId();
  const fieldRef = useRef<HTMLInputElement & HTMLTextAreaElement>(null);
  const previewRef = useRef<HTMLElement>(null);
  const returning = useRef(false);
  // Where focus goes once the next render lands: into the field, or back to the text.
  const focusNext = useRef<"field" | "preview" | null>(null);
  const canEdit = !disabled && !readOnly;

  useLayoutEffect(() => {
    const target = focusNext.current;
    focusNext.current = null;
    if (target === "field" && fieldRef.current) {
      const field = fieldRef.current;
      field.focus();
      if (selectOnFocus) field.select();
      else field.setSelectionRange(field.value.length, field.value.length);
    } else if (target === "preview" && previewRef.current) {
      returning.current = true;
      previewRef.current.focus();
      returning.current = false;
    }
  }, [editing, selectOnFocus]);

  const context: EditableContextValue = {
    editing,
    value,
    draft,
    invalid,
    placeholder,
    canEdit,
    activationMode,
    submitMode,
    maxLength,
    label: { "aria-label": ariaLabel, "aria-labelledby": ariaLabelledby },
    errorId,
    setField: (element) => {
      fieldRef.current = element;
    },
    setPreview: (element) => {
      previewRef.current = element;
    },
    isReturning: () => returning.current,
    setDraft: (next) => {
      setDraftState(next);
      // Reward early: the error goes as soon as there's something to save.
      if (invalid && next.trim() !== "") setInvalid(false);
    },
    edit: () => {
      if (!canEdit || editing) return;
      setDraftState(value);
      setInvalid(false);
      focusNext.current = "field";
      setEditing(true);
    },
    submit: (refocus) => {
      if (!editing) return;
      if (required && draft.trim() === "") {
        setInvalid(true);
        return;
      }
      if (draft !== value) {
        if (valueProp === undefined) setInner(draft);
        onValueChange?.(draft);
      }
      onSubmit?.(draft);
      setInvalid(false);
      if (refocus) focusNext.current = "preview";
      setEditing(false);
    },
    cancel: () => {
      if (!editing) return;
      setDraftState(value);
      setInvalid(false);
      onCancel?.();
      focusNext.current = "preview";
      setEditing(false);
    },
  };

  return (
    <EditableContext value={context}>
      <div
        data-slot="editable"
        data-editing={editing || undefined}
        data-invalid={invalid || undefined}
        data-disabled={disabled || undefined}
        className={cn("flex min-w-0 items-center gap-1", className)}
        // Leaving saves, unless submitMode is "enter". Moving between the field and its own buttons
        // doesn't count, so Tab reaches Save and Cancel without saving on the way.
        onBlur={(event) => {
          onBlur?.(event);
          if (!editing || event.currentTarget.contains(event.relatedTarget as Node | null)) return;
          if (submitMode !== "enter") context.submit(false);
        }}
        {...props}
      >
        {children}
      </div>
    </EditableContext>
  );
}

// The text and the field share one box: same padding, a negative margin that keeps the text where
// it sat, and the font they inherit. Neither adds height, so starting to edit moves nothing.
// On touch, at least 16px (iOS zooms into smaller fields); a larger inherited size stays. The
// preview and the field share it, so starting to edit still moves nothing.
const touchText = "pointer-coarse:text-[max(1em,1rem)]";
// The text's 6px of padding sits outside the column on the left, so it lines up with text around it. On
// the right it does too, unless something follows (the buttons): then a 4px margin plus the row's 4px
// gap keeps the box, and its focus glow, 8px clear of the next button.
const bleed = "-ms-1.5 -me-1.5 not-last:me-1";
const surface = `rounded-md px-1.5 ${bleed} text-left ${touchText}`;
const bloom =
  "outline-1 -outline-offset-1 outline-transparent transition-[background-color,outline-color,box-shadow] duration-150 ease-out focus-visible:outline-ring focus-visible:ring-2 focus-visible:ring-ring/20";

/** The text. A button that starts editing, unless it can't be edited. Hidden while editing. */
function EditablePreview({ className, onClick, onDoubleClick, onFocus, onKeyDown, ...props }: ComponentProps<"button">) {
  const editable = useEditable();
  const { setPreview, edit, isReturning, activationMode } = editable;
  if (editable.editing) return null;
  const empty = editable.value === "";
  const text = empty ? editable.placeholder : editable.value;
  const shared = {
    "data-slot": "editable-preview",
    "data-placeholder": empty || undefined,
    className: cn(surface, bloom, "min-w-0 break-words whitespace-pre-wrap data-placeholder:text-muted-foreground", className),
  };

  if (!editable.canEdit || editable.activationMode === "none") {
    return (
      <span ref={setPreview} {...shared}>
        {text}
      </span>
    );
  }

  return (
    <button
      ref={setPreview}
      type="button"
      {...shared}
      className={cn(shared.className, "hover:bg-muted")}
      onClick={(event: MouseEvent<HTMLButtonElement>) => {
        onClick?.(event);
        if (!event.defaultPrevented && activationMode === "click") edit();
      }}
      onDoubleClick={(event: MouseEvent<HTMLButtonElement>) => {
        onDoubleClick?.(event);
        if (!event.defaultPrevented && activationMode === "dblclick") edit();
      }}
      onFocus={(event: FocusEvent<HTMLButtonElement>) => {
        onFocus?.(event);
        if (!event.defaultPrevented && activationMode === "focus" && !isReturning()) edit();
      }}
      onKeyDown={(event: KeyboardEvent<HTMLButtonElement>) => {
        onKeyDown?.(event);
        if (event.defaultPrevented || (event.key !== "Enter" && event.key !== "F2")) return;
        event.preventDefault();
        edit();
      }}
      {...props}
    >
      {text}
    </button>
  );
}

const field =
  "col-start-1 row-start-1 w-full min-w-0 bg-transparent px-1.5 rounded-md aria-invalid:outline-destructive aria-invalid:focus-visible:outline-destructive aria-invalid:focus-visible:ring-destructive/20";

/** Shared props of the input and the textarea: value, keys, blur, label and error. */
function useField(multiline: boolean) {
  const editable = useEditable();
  return {
    editable,
    props: {
      ref: editable.setField,
      value: editable.draft,
      maxLength: editable.maxLength,
      ...editable.label,
      "aria-invalid": editable.invalid || undefined,
      "aria-describedby": editable.invalid ? editable.errorId : undefined,
      onChange: (event: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => editable.setDraft(event.target.value),
      onKeyDown: (event: KeyboardEvent<HTMLInputElement | HTMLTextAreaElement>) => {
        // Safari ends an IME word with an Enter that isn't flagged as composing, only as keyCode 229.
        if (event.nativeEvent.isComposing || event.keyCode === 229) return;
        if (event.key === "Escape") {
          event.preventDefault();
          editable.cancel();
        } else if (event.key === "Enter" && editable.submitMode !== "blur") {
          // In a textarea, Enter adds a line; Cmd or Ctrl+Enter saves.
          if (multiline && !(event.metaKey || event.ctrlKey)) return;
          event.preventDefault();
          editable.submit(true);
        }
      },
    },
  };
}

/** A one-line field, as wide as its text. Shown while editing. */
function EditableInput({ className, ...props }: Omit<ComponentProps<"input">, "value" | "defaultValue">) {
  const { editable, props: fieldProps } = useField(false);
  if (!editable.editing) return null;
  return (
    <span data-slot="editable-field" className={cn("inline-grid max-w-[calc(100%+0.75rem)] min-w-0 align-top", bleed, touchText)}>
      {/* min-w-0 lets a long title's copy shrink to the box, so the field never spills past it. */}
      <span data-slot="editable-sizer" aria-hidden="true" className="invisible col-start-1 row-start-1 min-w-0 overflow-hidden px-1.5 whitespace-pre">
        {editable.draft || editable.placeholder || " "}
      </span>
      <input
        data-slot="editable-input"
        // An input is about 20 characters wide by default; size 1 lets the hidden copy set the width.
        size={1}
        className={cn(field, bloom, className)}
        placeholder={editable.placeholder}
        {...fieldProps}
        {...props}
      />
    </span>
  );
}

/** A multi-line field that grows with its text. Shown while editing. */
function EditableTextarea({ className, ...props }: Omit<ComponentProps<"textarea">, "value" | "defaultValue">) {
  const { editable, props: fieldProps } = useField(true);
  if (!editable.editing) return null;
  return (
    <span data-slot="editable-field" className={cn("-mx-1.5 grid w-[calc(100%+0.75rem)] min-w-0", touchText)}>
      {/* The trailing space keeps a final empty line's height. */}
      <span data-slot="editable-sizer" aria-hidden="true" className="invisible col-start-1 row-start-1 px-1.5 break-words whitespace-pre-wrap">
        {`${editable.draft || editable.placeholder || ""} `}
      </span>
      <textarea
        data-slot="editable-textarea"
        rows={1}
        className={cn(field, bloom, "resize-none overflow-hidden", className)}
        placeholder={editable.placeholder}
        {...fieldProps}
        {...props}
      />
    </span>
  );
}

/** Keeps focus in the field, so pressing a button doesn't save by leaving it first. */
const keepFocus = (event: MouseEvent) => event.preventDefault();

/** A button that starts editing: a pencil unless you pass children. Hidden while editing. */
function EditableTrigger({ children, onClick, ...props }: ButtonProps) {
  const editable = useEditable();
  if (editable.editing) return null;
  return (
    <Button
      data-slot="editable-trigger"
      type="button"
      variant="ghost"
      size="icon-sm"
      aria-label="Edit"
      disabled={!editable.canEdit}
      onClick={(event) => {
        onClick?.(event);
        if (!event.defaultPrevented) editable.edit();
      }}
      {...props}
    >
      {children ?? <Pencil aria-hidden />}
    </Button>
  );
}

/** A button that saves the edit: a check unless you pass children. Shown while editing. */
function EditableSubmit({ children, onClick, ...props }: ButtonProps) {
  const editable = useEditable();
  if (!editable.editing) return null;
  return (
    <Button
      data-slot="editable-submit"
      type="button"
      variant="ghost"
      size="icon-sm"
      aria-label="Save"
      onMouseDown={keepFocus}
      onClick={(event) => {
        onClick?.(event);
        if (!event.defaultPrevented) editable.submit(true);
      }}
      {...props}
    >
      {children ?? <Check aria-hidden />}
    </Button>
  );
}

/** A button that cancels the edit: an x unless you pass children. Shown while editing. */
function EditableCancel({ children, onClick, ...props }: ButtonProps) {
  const editable = useEditable();
  if (!editable.editing) return null;
  return (
    <Button
      data-slot="editable-cancel"
      type="button"
      variant="ghost"
      size="icon-sm"
      aria-label="Cancel"
      onMouseDown={keepFocus}
      onClick={(event) => {
        onClick?.(event);
        if (!event.defaultPrevented) editable.cancel();
      }}
      {...props}
    >
      {children ?? <X aria-hidden />}
    </Button>
  );
}

/** The message shown while an empty required edit is held open. Announced when it appears. */
function EditableError({ className, children, ...props }: ComponentProps<"p">) {
  const editable = useEditable();
  return (
    <p
      data-slot="editable-error"
      id={editable.errorId}
      aria-live="polite"
      // Empty, it's visually hidden but stays in the accessibility tree, so screen readers announce
      // the message when it arrives (a region added with its text often isn't).
      className={cn("text-[13px] text-destructive empty:sr-only", className)}
      {...props}
    >
      {editable.invalid ? children : null}
    </p>
  );
}

export {
  Editable,
  EditableCancel,
  EditableError,
  EditableInput,
  EditablePreview,
  EditableSubmit,
  EditableTextarea,
  EditableTrigger,
  useEditable,
};
