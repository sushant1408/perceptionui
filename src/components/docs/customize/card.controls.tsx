"use client";

import { Button } from "@/registry/perception/ui/button";
import { Card, CardAction, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/registry/perception/ui/card";
import { Field, FieldLabel } from "@/registry/perception/ui/field";
import { Input } from "@/registry/perception/ui/input";
import { unless } from "./code";
import type { ControlsDef } from "./types";

/** The Card demo with the panel's size applied. At defaults it renders exactly `card-demo.tsx`. */
export const cardControls: ControlsDef = {
  controls: [{ kind: "select", prop: "size", label: "Size", options: ["default", "sm"], default: "default", code: [{ tag: "Card", value: unless("default") }] }],
  render: (values) => (
    <Card size={values.size as "default" | "sm"} className="w-full max-w-sm">
      <CardHeader>
        <CardTitle>Log in to your account</CardTitle>
        <CardDescription>Enter your email below to log in to your account.</CardDescription>
        <CardAction>
          <Button variant="link" className="h-auto px-0">
            Sign up
          </Button>
        </CardAction>
      </CardHeader>
      <form className="contents" onSubmit={(event) => event.preventDefault()}>
        <CardContent className="flex flex-col gap-4">
          <Field name="email">
            <FieldLabel>Email</FieldLabel>
            <Input type="email" autoComplete="email" placeholder="m@example.com" required />
          </Field>
          <Field name="password">
            <div className="flex items-center justify-between gap-2">
              <FieldLabel>Password</FieldLabel>
              <a href="#" className="text-[13px] text-muted-foreground underline-offset-4 hover:text-foreground hover:underline">
                Forgot your password?
              </a>
            </div>
            <Input type="password" autoComplete="current-password" required />
          </Field>
        </CardContent>
        <CardFooter className="flex-col gap-2">
          <Button type="submit" className="w-full">
            Log in
          </Button>
          <Button type="button" variant="outline" className="w-full">
            Log in with Google
          </Button>
        </CardFooter>
      </form>
    </Card>
  ),
};
