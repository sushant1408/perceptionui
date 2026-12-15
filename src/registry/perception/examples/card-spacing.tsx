"use client";

import { useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/registry/perception/ui/card";
import { Field, FieldLabel } from "@/registry/perception/ui/field";
import { Input } from "@/registry/perception/ui/input";
import { ToggleGroup, ToggleGroupItem } from "@/registry/perception/ui/toggle-group";

const spacings = {
  "16": "[--card-spacing:16px]",
  "20": "[--card-spacing:20px]",
  "24": "[--card-spacing:24px]",
  "32": "[--card-spacing:32px]",
} as const;
type Spacing = keyof typeof spacings;

export default function CardSpacing() {
  const [spacing, setSpacing] = useState<Spacing>("16");
  return (
    <div className="flex w-full max-w-sm flex-col items-center gap-4">
      <ToggleGroup
        variant="outline"
        size="sm"
        aria-label="Card spacing"
        value={[spacing]}
        onValueChange={(value) => {
          const next = value[0] as Spacing | undefined;
          if (next) setSpacing(next);
        }}
      >
        {Object.keys(spacings).map((value) => (
          <ToggleGroupItem key={value} value={value} className="tabular-nums">
            {value}px
          </ToggleGroupItem>
        ))}
      </ToggleGroup>
      <Card className={`w-full ${spacings[spacing]}`}>
        <CardHeader>
          <CardTitle>Invite your team</CardTitle>
          <CardDescription>They get access to every project in this workspace.</CardDescription>
        </CardHeader>
        <CardContent>
          <Field name="invite">
            <FieldLabel>Email addresses</FieldLabel>
            <Input placeholder="ana@example.com, sam@example.com" autoComplete="off" />
          </Field>
        </CardContent>
      </Card>
    </div>
  );
}
