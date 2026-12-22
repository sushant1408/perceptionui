"use client";

import type { Separator } from "fumadocs-core/page-tree";
import { SidebarSeparator } from "fumadocs-ui/components/sidebar/base";

/**
 * A group heading in the docs sidebar, as Fumadocs draws it one folder deep, except that one opening
 * its folder sits close under the folder's title: there is no group before it to stand apart from.
 */
export function SidebarHeading({ item }: { item: Separator }) {
  return <SidebarSeparator className="mb-1 ps-5 first:mt-1.5">{item.name}</SidebarSeparator>;
}
