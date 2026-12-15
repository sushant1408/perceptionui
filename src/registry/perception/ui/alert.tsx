import type { ComponentProps } from "react";
import { cn } from "@/registry/perception/lib/utils";

const variants = {
  default: "",
  // Solid red for the description too: at 90% it falls below 4.5:1 on the dark card.
  destructive: "text-destructive *:data-[slot=alert-description]:text-destructive",
} as const;

export interface AlertOwnProps {
  /**
   * `destructive` is for something that went wrong. It is announced as an alert; `default` is a
   * polite status.
   * @remarks `"default" | "destructive"`
   * @defaultValue "default"
   */
  variant?: keyof typeof variants;
}

/** A message in the flow of the page: an icon, a title, a description and an optional action. */
function Alert({ variant = "default", className, ...props }: AlertOwnProps & ComponentProps<"div">) {
  return (
    <div
      data-slot="alert"
      data-variant={variant}
      role={variant === "destructive" ? "alert" : "status"}
      className={cn(
        "relative grid w-full grid-cols-[0_1fr] items-start gap-y-0.5 rounded-xl border bg-card px-4 py-3 text-sm text-card-foreground",
        "has-[>svg]:grid-cols-[--spacing(4)_1fr] has-[>svg]:gap-x-3 [&>svg]:size-4 [&>svg]:translate-y-0.5 [&>svg]:text-current",
        "has-data-[slot=alert-action]:pe-24",
        variants[variant],
        className,
      )}
      {...props}
    />
  );
}

function AlertTitle({ className, ...props }: ComponentProps<"div">) {
  return <div data-slot="alert-title" className={cn("col-start-2 font-medium text-pretty", className)} {...props} />;
}

function AlertDescription({ className, ...props }: ComponentProps<"div">) {
  return (
    <div
      data-slot="alert-description"
      className={cn("col-start-2 grid justify-items-start gap-1 text-pretty text-muted-foreground", className)}
      {...props}
    />
  );
}

/** A small button or link in the alert's top-right corner. The text leaves room for it. */
function AlertAction({ className, ...props }: ComponentProps<"div">) {
  return <div data-slot="alert-action" className={cn("absolute end-3 top-2.5", className)} {...props} />;
}

export { Alert, AlertAction, AlertDescription, AlertTitle };
