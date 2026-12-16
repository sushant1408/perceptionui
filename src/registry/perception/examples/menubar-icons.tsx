"use client";

import { ClipboardPaste, Copy, FilePlus, FolderOpen, Save, Scissors, Trash2 } from "lucide-react";
import { Menubar, MenubarContent, MenubarItem, MenubarMenu, MenubarSeparator, MenubarShortcut, MenubarTrigger } from "@/registry/perception/ui/menubar";

export default function MenubarIcons() {
  return (
    <Menubar>
      <MenubarMenu>
        <MenubarTrigger>File</MenubarTrigger>
        <MenubarContent>
          <MenubarItem>
            <FilePlus aria-hidden /> New file <MenubarShortcut>Cmd N</MenubarShortcut>
          </MenubarItem>
          <MenubarItem>
            <FolderOpen aria-hidden /> Open... <MenubarShortcut>Cmd O</MenubarShortcut>
          </MenubarItem>
          <MenubarItem>
            <Save aria-hidden /> Save <MenubarShortcut>Cmd S</MenubarShortcut>
          </MenubarItem>
          <MenubarSeparator />
          <MenubarItem variant="destructive">
            <Trash2 aria-hidden /> Move to trash
          </MenubarItem>
        </MenubarContent>
      </MenubarMenu>
      <MenubarMenu>
        <MenubarTrigger>Edit</MenubarTrigger>
        <MenubarContent>
          <MenubarItem>
            <Scissors aria-hidden /> Cut <MenubarShortcut>Cmd X</MenubarShortcut>
          </MenubarItem>
          <MenubarItem>
            <Copy aria-hidden /> Copy <MenubarShortcut>Cmd C</MenubarShortcut>
          </MenubarItem>
          <MenubarItem>
            <ClipboardPaste aria-hidden /> Paste <MenubarShortcut>Cmd V</MenubarShortcut>
          </MenubarItem>
        </MenubarContent>
      </MenubarMenu>
    </Menubar>
  );
}
