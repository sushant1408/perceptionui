/** The Hairline field look every text field shares (Input, Textarea, InputGroup), for their tests. */
export const FIELD_LOOK = [
  "border",
  "border-input",
  "bg-transparent",
  "rounded-lg",
  "enabled:not-aria-invalid:not-data-invalid:hover:border-foreground/25",
  "transition-[border-color,outline-color,box-shadow]",
  "duration-150",
  "ease-out",
  "placeholder:text-muted-foreground",
  "data-invalid:border-destructive",
  "aria-invalid:border-destructive",
  "disabled:cursor-not-allowed",
  "disabled:opacity-50",
  "text-[length:var(--field-text,1rem)]",
  "pointer-fine:[--field-text:0.875rem]",
];
