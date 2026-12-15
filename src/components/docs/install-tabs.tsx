"use client";

import { Tab, Tabs, type TabProps, type TabsProps } from "fumadocs-ui/components/tabs";
import { useEffect } from "react";

/** Fumadocs stores a tab group's choice under its groupId: session storage first, then local storage. */
export const INSTALL_STORAGE_KEY = "install";

/**
 * Inlined in <head>. Fumadocs reads the stored choice only once the page's JavaScript runs, so on a
 * prerendered page the CLI tab would show first and then jump. This marks <html> before first paint,
 * and globals.css shows the Manual tab until the tabs take over. Mirrors Fumadocs' storage order.
 */
export const installScript = `(function(){try{var k=${JSON.stringify(INSTALL_STORAGE_KEY)};var v=sessionStorage.getItem(k)||localStorage.getItem(k);if(v==="manual")document.documentElement.dataset.installPrepaint="manual"}catch(e){}})()`;

/** The CLI and Manual install tabs: one choice for every component page, remembered across visits. */
function InstallTabs(props: TabsProps) {
  // Fumadocs has applied the stored choice by now, so the pre-paint hint is no longer needed.
  useEffect(() => {
    delete document.documentElement.dataset.installPrepaint;
  }, []);
  return <Tabs groupId={INSTALL_STORAGE_KEY} persist data-install-tabs="" {...props} />;
}

const isInstall = (items?: string[]) => items?.length === 2 && items[0] === "CLI" && items[1] === "Manual";

/** MDX `Tabs`: the install pair shares one remembered choice; any other set of tabs is left as is. */
export function DocsTabs(props: TabsProps) {
  return isInstall(props.items) ? <InstallTabs {...props} /> : <Tabs {...props} />;
}

/**
 * MDX `Tab`: keeps its panel in the HTML even when closed, so the remembered install tab can show
 * before the page's JavaScript runs, and the page's find-in-page reaches it too.
 */
export function DocsTab({ value, ...props }: TabProps) {
  return <Tab value={value} keepMounted data-tab={value?.toLowerCase()} {...props} />;
}
