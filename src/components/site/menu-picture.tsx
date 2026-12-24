"use client";

import dynamic from "next/dynamic";

/** The menu's screenshots. They load with the first opening, so pages don't carry them. */
export const MenuPicture = dynamic(() => import("./menu-wall").then((file) => file.MenuWall), { ssr: false });
