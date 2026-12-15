"use client";

import type { Input as BaseInput } from "@base-ui/react/input";
import { Eye, EyeOff } from "lucide-react";
import { useEffect, useEffectEvent, useId, useLayoutEffect, useRef, useState, type MouseEvent } from "react";
import { flushSync } from "react-dom";
import { InputGroup, InputGroupAddon, InputGroupButton, InputGroupInput } from "@/registry/perception/ui/input-group";

export interface PasswordInputOwnProps {
  /**
   * Show the button that reveals the password.
   * @defaultValue true
   */
  toggle?: boolean;
  /** Whether the password shows as text, when you control it. */
  visible?: boolean;
  /**
   * Whether the password starts out showing.
   * @defaultValue false
   */
  defaultVisible?: boolean;
  /** Called with the new state when the button is pressed, and with `false` when the form submits. */
  onVisibleChange?: (visible: boolean) => void;
  /**
   * The button's name while the password is hidden.
   * @defaultValue "Show password"
   */
  showLabel?: string;
  /**
   * The button's name while the password shows.
   * @defaultValue "Hide password"
   */
  hideLabel?: string;
}

/**
 * A password field with a button that shows and hides it. `className` sizes the field; every other
 * prop goes to the input. The password hides again when its form submits, so the browser never
 * stores it as visible text.
 */
function PasswordInput({
  toggle = true,
  visible,
  defaultVisible = false,
  onVisibleChange,
  showLabel = "Show password",
  hideLabel = "Hide password",
  id,
  disabled,
  autoComplete = "current-password",
  className,
  ref,
  ...props
}: PasswordInputOwnProps & Omit<BaseInput.Props, "type" | "className"> & { className?: string }) {
  const [inner, setInner] = useState(defaultVisible);
  const shown = visible ?? inner;
  const fallbackId = useId();
  const inputId = id ?? fallbackId;
  const input = useRef<HTMLInputElement>(null);
  // Where the cursor was before the type changed, since some browsers reset it on the switch.
  const selection = useRef<[number | null, number | null] | null>(null);

  const setShown = (next: boolean) => {
    if (visible === undefined) setInner(next);
    onVisibleChange?.(next);
  };

  useLayoutEffect(() => {
    const element = input.current;
    if (!element || !selection.current) return;
    const [start, end] = selection.current;
    selection.current = null;
    if (start !== null && end !== null) element.setSelectionRange(start, end);
  }, [shown]);

  // Hide before the form's own submit handlers run (this listener sits on the form itself, so it
  // fires before React's, which listens at the root), and before the browser offers to save it.
  const hideOnSubmit = useEffectEvent(() => {
    if (input.current) input.current.type = "password";
    if (shown) flushSync(() => setShown(false));
  });
  useEffect(() => {
    const form = input.current?.form;
    if (!form) return;
    const listener = () => hideOnSubmit();
    form.addEventListener("submit", listener);
    return () => form.removeEventListener("submit", listener);
  }, []);

  return (
    <InputGroup className={className}>
      <InputGroupInput
        ref={(element: HTMLInputElement | null) => {
          input.current = element;
          if (typeof ref === "function") ref(element);
          else if (ref) ref.current = element;
        }}
        id={inputId}
        type={shown ? "text" : "password"}
        autoComplete={autoComplete}
        disabled={disabled}
        {...props}
      />
      {toggle && (
        <InputGroupAddon align="inline-end">
          <InputGroupButton
            type="button"
            size="icon-xs"
            aria-label={shown ? hideLabel : showLabel}
            aria-pressed={shown}
            aria-controls={inputId}
            disabled={disabled}
            // Keep focus, and so the cursor, in the field.
            onMouseDown={(event: MouseEvent) => event.preventDefault()}
            onClick={() => {
              const element = input.current;
              if (element && document.activeElement === element) {
                selection.current = [element.selectionStart, element.selectionEnd];
              }
              setShown(!shown);
            }}
          >
            {shown ? <EyeOff aria-hidden /> : <Eye aria-hidden />}
          </InputGroupButton>
        </InputGroupAddon>
      )}
    </InputGroup>
  );
}

export { PasswordInput };
