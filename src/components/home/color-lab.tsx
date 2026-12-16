"use client";

import { SiteThemeSwitcher } from "@/components/site/site-theme-switcher";
import { Avatar, AvatarFallback, AvatarGroup, AvatarGroupCount, AvatarImage } from "@/registry/perception/ui/avatar";
import { Badge } from "@/registry/perception/ui/badge";
import { Button } from "@/registry/perception/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/registry/perception/ui/card";
import { Field, FieldItem, FieldLabel } from "@/registry/perception/ui/field";
import { Input } from "@/registry/perception/ui/input";
import { Rating } from "@/registry/perception/ui/rating";
import { Slider, SliderLabel, SliderValue } from "@/registry/perception/ui/slider";
import { Switch } from "@/registry/perception/ui/switch";
import { AccentSwatches, CornerSlider, useAccentTokens } from "./accent";
import { CopyLine } from "./copy-line";

const team = [
  { name: "Mei Tanaka", initials: "MT", src: "https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=96&h=96&fit=crop&crop=faces" },
  { name: "Jonas Becker", initials: "JB", src: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=96&h=96&fit=crop&crop=faces" },
  { name: "Priya Raman", initials: "PR", src: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=96&h=96&fit=crop&crop=faces" },
];

/** Accent, theme and corners, restyling a set of real cards. */
export function ColorLab() {
  const tokens = useAccentTokens();
  return (
    <div className="flex flex-col gap-4">
      <div className="grid grid-cols-1 gap-5 rounded-2xl bg-card p-5 inset-ring inset-ring-foreground/10 sm:grid-cols-2">
        <div className="flex flex-col gap-2">
          <span className="text-sm font-medium">Accent</span>
          <AccentSwatches />
        </div>
        <div className="flex flex-col gap-2">
          <span className="text-sm font-medium">Theme</span>
          <SiteThemeSwitcher variant="switch" />
        </div>
        <div className="sm:col-span-2">
          <CornerSlider />
        </div>
        <CopyLine
          className="sm:col-span-2"
          label="Copy theme"
          text={tokens}
        />
      </div>
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <Card className="sm:col-span-2">
          <CardHeader>
            <CardTitle>Invite your team</CardTitle>
            <CardDescription>They&apos;ll get access to Northwind right away.</CardDescription>
          </CardHeader>
          <CardContent className="flex flex-col gap-4">
            <form className="flex gap-2" onSubmit={(event) => event.preventDefault()}>
              <Input type="email" placeholder="name@company.com" aria-label="Email address" autoComplete="off" />
              <Button type="submit">Invite</Button>
            </form>
            <AvatarGroup>
              {team.map((person) => (
                <Avatar key={person.name}>
                  <AvatarImage src={person.src} alt={person.name} />
                  <AvatarFallback delay={600}>{person.initials}</AvatarFallback>
                </Avatar>
              ))}
              <AvatarGroupCount>
                <span aria-hidden>+5</span>
                <span className="sr-only">and 5 more</span>
              </AvatarGroupCount>
            </AvatarGroup>
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle>Notifications</CardTitle>
          </CardHeader>
          <CardContent>
            <Field>
              <FieldItem>
                <FieldLabel>
                  <Switch defaultChecked />
                  Product updates
                </FieldLabel>
              </FieldItem>
              <FieldItem>
                <FieldLabel>
                  <Switch />
                  Weekly digest
                </FieldLabel>
              </FieldItem>
            </Field>
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center justify-between gap-2">
              Seats <Badge>Pro</Badge>
            </CardTitle>
          </CardHeader>
          <CardContent className="flex flex-col gap-5">
            <Slider defaultValue={12} max={50} locale="en-US">
              <div className="flex items-center justify-between">
                <SliderLabel>In use</SliderLabel>
                <SliderValue />
              </div>
            </Slider>
            <Rating defaultValue={4} aria-label="Rate this template" />
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
