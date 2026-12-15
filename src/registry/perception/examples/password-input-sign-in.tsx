"use client";

import { Form } from "@base-ui/react/form";
import { useState } from "react";
import { Button } from "@/registry/perception/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/registry/perception/ui/card";
import { Field, FieldError, FieldLabel } from "@/registry/perception/ui/field";
import { Input } from "@/registry/perception/ui/input";
import { PasswordInput } from "@/registry/perception/ui/password-input";

export default function PasswordInputSignIn() {
  const [signedIn, setSignedIn] = useState<string | null>(null);

  return (
    <Card className="w-full max-w-sm">
      <CardHeader>
        <CardTitle>Sign in to Perception</CardTitle>
        <CardDescription>Use the email you signed up with.</CardDescription>
      </CardHeader>
      <CardContent>
        <Form onFormSubmit={(values) => setSignedIn(String(values.email))} className="flex flex-col gap-4">
          <Field name="email">
            <FieldLabel>Email</FieldLabel>
            <Input type="email" required autoComplete="username" defaultValue="maria.fernandez-oyelaran@perception-labs.dev" />
            <FieldError match="valueMissing">Enter your email.</FieldError>
            <FieldError match="typeMismatch">Enter an email like name@example.com.</FieldError>
          </Field>
          <Field name="password">
            <div className="flex items-center justify-between">
              <FieldLabel>Password</FieldLabel>
              <a href="#" className="text-[13px] text-muted-foreground underline-offset-4 hover:text-foreground hover:underline">
                Forgot password?
              </a>
            </div>
            <PasswordInput required />
            <FieldError match="valueMissing">Enter your password.</FieldError>
          </Field>
          <Button type="submit" className="w-full">
            Sign in
          </Button>
          <p role="status" className="min-h-5 text-center text-[13px] text-muted-foreground">
            {signedIn ? `Signed in as ${signedIn}` : ""}
          </p>
        </Form>
      </CardContent>
    </Card>
  );
}
