"use client";

import { useState } from "react";
import { Menubar, MenubarContent, MenubarGroup, MenubarLabel, MenubarMenu, MenubarRadioGroup, MenubarRadioItem, MenubarSeparator, MenubarTrigger } from "@/registry/perception/ui/menubar";

export default function MenubarRadio() {
  const [size, setSize] = useState("medium");
  const [sort, setSort] = useState("name");

  return (
    <Menubar>
      <MenubarMenu>
        <MenubarTrigger>Text</MenubarTrigger>
        <MenubarContent>
          <MenubarGroup>
            <MenubarLabel inset>Size</MenubarLabel>
            <MenubarRadioGroup value={size} onValueChange={setSize}>
              <MenubarRadioItem value="small">Small</MenubarRadioItem>
              <MenubarRadioItem value="medium">Medium</MenubarRadioItem>
              <MenubarRadioItem value="large">Large</MenubarRadioItem>
            </MenubarRadioGroup>
          </MenubarGroup>
        </MenubarContent>
      </MenubarMenu>
      <MenubarMenu>
        <MenubarTrigger>Sort</MenubarTrigger>
        <MenubarContent>
          <MenubarRadioGroup value={sort} onValueChange={setSort}>
            <MenubarRadioItem value="name">Name</MenubarRadioItem>
            <MenubarRadioItem value="date">Date modified</MenubarRadioItem>
            <MenubarRadioItem value="size">Size</MenubarRadioItem>
          </MenubarRadioGroup>
          <MenubarSeparator />
          <MenubarRadioGroup defaultValue="ascending">
            <MenubarRadioItem value="ascending">Ascending</MenubarRadioItem>
            <MenubarRadioItem value="descending">Descending</MenubarRadioItem>
          </MenubarRadioGroup>
        </MenubarContent>
      </MenubarMenu>
    </Menubar>
  );
}
