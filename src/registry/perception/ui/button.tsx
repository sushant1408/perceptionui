import { Button as BaseButton } from "@base-ui/react/button";
import { cn } from "@/registry/perception/lib/utils";

const base =
  "relative inline-flex shrink-0 items-center justify-center gap-1.5 rounded-lg text-sm font-medium whitespace-nowrap select-none touch-manipulation transition-[background-color,border-color,color,text-decoration-color,scale,outline-color,box-shadow] duration-150 ease-out active:scale-[0.97] outline-1 -outline-offset-1 outline-transparent focus-visible:outline-ring focus-visible:ring-2 focus-visible:ring-ring/20 data-disabled:pointer-events-none data-disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4";

const variants = {
  default: "bg-primary text-primary-foreground hover:bg-primary/90",
  secondary: "bg-secondary text-secondary-foreground hover:bg-secondary/80",
  outline: "border border-input bg-transparent hover:bg-accent hover:text-accent-foreground",
  ghost: "hover:bg-accent hover:text-accent-foreground",
  // Tinted, not filled: white text on the destructive color is below AA in dark mode.
  destructive: "bg-destructive/15 text-destructive hover:bg-destructive/25",
  link: "text-foreground underline underline-offset-4 decoration-foreground/30 hover:decoration-foreground",
} as const;

// On touch, small sizes keep their look and gain an invisible hit area at least 44px each way.
const touchTarget =
  "pointer-coarse:before:absolute pointer-coarse:before:top-1/2 pointer-coarse:before:left-1/2 pointer-coarse:before:h-11 pointer-coarse:before:w-[max(100%,2.75rem)] pointer-coarse:before:-translate-1/2";

// An icon marked data-icon="inline-start" or "inline-end" trims the padding on its side, so the
// button looks centered.
const sizes = {
  xs: `h-6 gap-1 rounded-md px-2 text-xs has-data-[icon=inline-start]:pl-1.5 has-data-[icon=inline-end]:pr-1.5 [&_svg:not([class*='size-'])]:size-3.5 ${touchTarget}`,
  sm: `h-7 gap-1 px-2.5 text-[13px] has-data-[icon=inline-start]:pl-2 has-data-[icon=inline-end]:pr-2 ${touchTarget}`,
  default: "h-8 px-3 has-data-[icon=inline-start]:pl-2.5 has-data-[icon=inline-end]:pr-2.5 pointer-coarse:h-11",
  lg: "h-10 px-4 has-data-[icon=inline-start]:pl-3.5 has-data-[icon=inline-end]:pr-3.5 pointer-coarse:h-11",
  icon: `size-8 ${touchTarget}`,
  "icon-xs": `size-6 rounded-md [&_svg:not([class*='size-'])]:size-3.5 ${touchTarget}`,
  "icon-sm": `size-7 ${touchTarget}`,
  "icon-lg": "size-10 pointer-coarse:size-11",
} as const;

export interface ButtonOwnProps {
  /**
   * How much the button stands out. `default` is the Acid primary action; `outline` and `ghost`
   * are for everything else; `destructive` is for actions that delete or can't be undone.
   * @remarks `"default" | "secondary" | "outline" | "ghost" | "destructive" | "link"`
   * @defaultValue "default"
   */
  variant?: keyof typeof variants;
  /**
   * Height: 24px, 28px, 32px or 40px; the `icon` sizes are square. On touch screens `default`, `lg`
   * and `icon-lg` grow to 44px, and the smaller sizes get a 44px hit area without changing their look.
   * @remarks `"xs" | "sm" | "default" | "lg" | "icon" | "icon-xs" | "icon-sm" | "icon-lg"`
   * @defaultValue "default"
   */
  size?: keyof typeof sizes;
}

export type ButtonProps = ButtonOwnProps & BaseButton.Props;

/** The button's classes, for elements that should look like a Button without being one. */
function buttonVariants({
  variant = "default",
  size = "default",
  className,
}: ButtonOwnProps & { className?: string } = {}): string {
  return cn(base, variants[variant], sizes[size], className);
}

function Button({ variant = "default", size = "default", className, ...props }: ButtonProps) {
  return (
    <BaseButton
      data-slot="button"
      data-variant={variant}
      data-size={size}
      // A string stays a string, so a server component can render a Button: functions can't cross
      // to Base UI's client Button. Only a function className is resolved against the state.
      className={
        typeof className === "function"
          ? (state) => buttonVariants({ variant, size, className: className(state) })
          : buttonVariants({ variant, size, className })
      }
      {...props}
    />
  );
}

export { Button, buttonVariants };
