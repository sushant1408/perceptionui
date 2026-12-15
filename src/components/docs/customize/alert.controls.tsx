"use client";

import { Bell, CircleCheck } from "lucide-react";
import { Alert, AlertDescription, AlertTitle } from "@/registry/perception/ui/alert";
import { unless } from "./code";
import type { ControlsDef } from "./types";

type Variant = "default" | "destructive";

/** The Alert demo with the panel's variant on both alerts. At defaults it renders exactly `alert-demo.tsx`. */
export const alertControls: ControlsDef = {
  controls: [{ kind: "select", prop: "variant", label: "Variant", options: ["default", "destructive"], default: "default", code: [{ tag: "Alert", value: unless("default") }] }],
  render: (values) => {
    const variant = values.variant === "default" ? undefined : (values.variant as Variant);
    return (
      <div className="flex w-full max-w-md flex-col gap-4">
        <Alert variant={variant}>
          <CircleCheck aria-hidden />
          <AlertTitle>Payment successful</AlertTitle>
          <AlertDescription>
            Your payment of $129.00 to Perception Labs went through. The receipt is on its way to ana.lima@perception-labs.dev.
          </AlertDescription>
        </Alert>
        <Alert variant={variant}>
          <Bell aria-hidden />
          <AlertTitle>Scheduled reports are here</AlertTitle>
          <AlertDescription>Get a summary of your workspace in your inbox every Monday morning.</AlertDescription>
        </Alert>
      </div>
    );
  },
};
