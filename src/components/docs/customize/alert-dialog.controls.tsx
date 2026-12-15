"use client";

import { Button } from "@/registry/perception/ui/button";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/registry/perception/ui/alert-dialog";
import { unless } from "./code";
import type { ControlsDef } from "./types";

/** The Alert Dialog demo with the panel's size. At defaults it renders exactly `alert-dialog-demo.tsx`. */
export const alertDialogControls: ControlsDef = {
  controls: [{ kind: "select", prop: "size", label: "Size", options: ["default", "sm"], default: "default", code: [{ tag: "AlertDialogContent", value: unless("default") }] }],
  render: (values) => (
    <AlertDialog>
      <AlertDialogTrigger render={<Button variant="outline" />}>Delete project</AlertDialogTrigger>
      <AlertDialogContent size={values.size === "default" ? undefined : "sm"}>
        <AlertDialogHeader>
          <AlertDialogTitle>Delete &quot;Perception Design System: Tokens, Components and Docs&quot;?</AlertDialogTitle>
          <AlertDialogDescription>
            This permanently deletes the project, its 214 files and 38 comments. Everyone it&apos;s shared with loses
            access. This can&apos;t be undone.
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel>Cancel</AlertDialogCancel>
          <AlertDialogAction variant="destructive">Delete project</AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  ),
};
