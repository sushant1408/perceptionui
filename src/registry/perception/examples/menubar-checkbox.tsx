"use client";

import { useState } from "react";
import { Menubar, MenubarCheckboxItem, MenubarContent, MenubarGroup, MenubarLabel, MenubarMenu, MenubarSeparator, MenubarTrigger } from "@/registry/perception/ui/menubar";

export default function MenubarCheckbox() {
  const [view, setView] = useState({ grid: true, rulers: false, guides: true });
  const [panels, setPanels] = useState({ layers: true, assets: false });

  return (
    <Menubar>
      <MenubarMenu>
        <MenubarTrigger>View</MenubarTrigger>
        <MenubarContent>
          <MenubarCheckboxItem checked={view.grid} onCheckedChange={(grid) => setView({ ...view, grid })}>
            Grid
          </MenubarCheckboxItem>
          <MenubarCheckboxItem checked={view.rulers} onCheckedChange={(rulers) => setView({ ...view, rulers })}>
            Rulers
          </MenubarCheckboxItem>
          <MenubarCheckboxItem checked={view.guides} onCheckedChange={(guides) => setView({ ...view, guides })}>
            Guides
          </MenubarCheckboxItem>
        </MenubarContent>
      </MenubarMenu>
      <MenubarMenu>
        <MenubarTrigger>Window</MenubarTrigger>
        <MenubarContent>
          <MenubarGroup>
            <MenubarLabel inset>Panels</MenubarLabel>
            <MenubarCheckboxItem checked={panels.layers} onCheckedChange={(layers) => setPanels({ ...panels, layers })}>
              Layers
            </MenubarCheckboxItem>
            <MenubarCheckboxItem checked={panels.assets} onCheckedChange={(assets) => setPanels({ ...panels, assets })}>
              Assets
            </MenubarCheckboxItem>
          </MenubarGroup>
          <MenubarSeparator />
          <MenubarCheckboxItem disabled checked>
            Inspector (always on)
          </MenubarCheckboxItem>
        </MenubarContent>
      </MenubarMenu>
    </Menubar>
  );
}
