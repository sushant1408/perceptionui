"use client";

import { type ComponentType, lazy } from "react";

/**
 * Every example, each loaded on its own: all docs pages share one route, so importing them up
 * front would send every example to every page. A page downloads only the examples it shows.
 */
export const exampleLoaders: Record<string, () => Promise<{ default: ComponentType }>> = {
  "alert-action": () => import("@/registry/perception/examples/alert-action"),
  "alert-basic": () => import("@/registry/perception/examples/alert-basic"),
  "alert-colors": () => import("@/registry/perception/examples/alert-colors"),
  "alert-demo": () => import("@/registry/perception/examples/alert-demo"),
  "alert-destructive": () => import("@/registry/perception/examples/alert-destructive"),
  "autocomplete-async": () => import("@/registry/perception/examples/autocomplete-async"),
  "autocomplete-auto-highlight": () => import("@/registry/perception/examples/autocomplete-auto-highlight"),
  "autocomplete-demo": () => import("@/registry/perception/examples/autocomplete-demo"),
  "autocomplete-grouped": () => import("@/registry/perception/examples/autocomplete-grouped"),
  "autocomplete-inline": () => import("@/registry/perception/examples/autocomplete-inline"),
  "autocomplete-limit": () => import("@/registry/perception/examples/autocomplete-limit"),
  "avatar-badge": () => import("@/registry/perception/examples/avatar-badge"),
  "avatar-badge-icon": () => import("@/registry/perception/examples/avatar-badge-icon"),
  "avatar-basic": () => import("@/registry/perception/examples/avatar-basic"),
  "avatar-demo": () => import("@/registry/perception/examples/avatar-demo"),
  "avatar-dropdown": () => import("@/registry/perception/examples/avatar-dropdown"),
  "avatar-group": () => import("@/registry/perception/examples/avatar-group"),
  "avatar-group-count": () => import("@/registry/perception/examples/avatar-group-count"),
  "avatar-group-icon": () => import("@/registry/perception/examples/avatar-group-icon"),
  "avatar-sizes": () => import("@/registry/perception/examples/avatar-sizes"),
  "badge-demo": () => import("@/registry/perception/examples/badge-demo"),
  "badge-variants": () => import("@/registry/perception/examples/badge-variants"),
  "badge-with-icon": () => import("@/registry/perception/examples/badge-with-icon"),
  "breadcrumb-basic": () => import("@/registry/perception/examples/breadcrumb-basic"),
  "breadcrumb-collapsed": () => import("@/registry/perception/examples/breadcrumb-collapsed"),
  "breadcrumb-demo": () => import("@/registry/perception/examples/breadcrumb-demo"),
  "breadcrumb-dropdown": () => import("@/registry/perception/examples/breadcrumb-dropdown"),
  "breadcrumb-link": () => import("@/registry/perception/examples/breadcrumb-link"),
  "breadcrumb-separator": () => import("@/registry/perception/examples/breadcrumb-separator"),
  "button-as-link": () => import("@/registry/perception/examples/button-as-link"),
  "button-demo": () => import("@/registry/perception/examples/button-demo"),
  "button-group-demo": () => import("@/registry/perception/examples/button-group-demo"),
  "button-group-dropdown": () => import("@/registry/perception/examples/button-group-dropdown"),
  "button-group-input": () => import("@/registry/perception/examples/button-group-input"),
  "button-group-input-group": () => import("@/registry/perception/examples/button-group-input-group"),
  "button-group-nested": () => import("@/registry/perception/examples/button-group-nested"),
  "button-group-orientation": () => import("@/registry/perception/examples/button-group-orientation"),
  "button-group-pagination": () => import("@/registry/perception/examples/button-group-pagination"),
  "button-group-popover": () => import("@/registry/perception/examples/button-group-popover"),
  "button-group-select": () => import("@/registry/perception/examples/button-group-select"),
  "button-group-separator": () => import("@/registry/perception/examples/button-group-separator"),
  "button-group-sizes": () => import("@/registry/perception/examples/button-group-sizes"),
  "button-group-split": () => import("@/registry/perception/examples/button-group-split"),
  "button-icon": () => import("@/registry/perception/examples/button-icon"),
  "button-rounded": () => import("@/registry/perception/examples/button-rounded"),
  "button-sizes": () => import("@/registry/perception/examples/button-sizes"),
  "button-spinner": () => import("@/registry/perception/examples/button-spinner"),
  "button-variants": () => import("@/registry/perception/examples/button-variants"),
  "button-with-icon": () => import("@/registry/perception/examples/button-with-icon"),
  "card-demo": () => import("@/registry/perception/examples/card-demo"),
  "card-edge-to-edge": () => import("@/registry/perception/examples/card-edge-to-edge"),
  "card-image": () => import("@/registry/perception/examples/card-image"),
  "card-small": () => import("@/registry/perception/examples/card-small"),
  "card-spacing": () => import("@/registry/perception/examples/card-spacing"),
  "checkbox-basic": () => import("@/registry/perception/examples/checkbox-basic"),
  "checkbox-card": () => import("@/registry/perception/examples/checkbox-card"),
  "checkbox-demo": () => import("@/registry/perception/examples/checkbox-demo"),
  "checkbox-description": () => import("@/registry/perception/examples/checkbox-description"),
  "checkbox-disabled": () => import("@/registry/perception/examples/checkbox-disabled"),
  "checkbox-group-list": () => import("@/registry/perception/examples/checkbox-group-list"),
  "checkbox-invalid": () => import("@/registry/perception/examples/checkbox-invalid"),
  "checkbox-select-all": () => import("@/registry/perception/examples/checkbox-select-all"),
  "collapsible-basic": () => import("@/registry/perception/examples/collapsible-basic"),
  "collapsible-controlled": () => import("@/registry/perception/examples/collapsible-controlled"),
  "collapsible-demo": () => import("@/registry/perception/examples/collapsible-demo"),
  "collapsible-file-tree": () => import("@/registry/perception/examples/collapsible-file-tree"),
  "collapsible-settings": () => import("@/registry/perception/examples/collapsible-settings"),
  "combobox-auto-highlight": () => import("@/registry/perception/examples/combobox-auto-highlight"),
  "combobox-clear": () => import("@/registry/perception/examples/combobox-clear"),
  "combobox-custom-items": () => import("@/registry/perception/examples/combobox-custom-items"),
  "combobox-demo": () => import("@/registry/perception/examples/combobox-demo"),
  "combobox-disabled": () => import("@/registry/perception/examples/combobox-disabled"),
  "combobox-groups": () => import("@/registry/perception/examples/combobox-groups"),
  "combobox-input-group": () => import("@/registry/perception/examples/combobox-input-group"),
  "combobox-invalid": () => import("@/registry/perception/examples/combobox-invalid"),
  "combobox-multiple": () => import("@/registry/perception/examples/combobox-multiple"),
  "combobox-popup": () => import("@/registry/perception/examples/combobox-popup"),
  "dialog-controlled": () => import("@/registry/perception/examples/dialog-controlled"),
  "dialog-demo": () => import("@/registry/perception/examples/dialog-demo"),
  "dialog-destructive": () => import("@/registry/perception/examples/dialog-destructive"),
  "dialog-nested": () => import("@/registry/perception/examples/dialog-nested"),
  "dialog-scroll": () => import("@/registry/perception/examples/dialog-scroll"),
  "dropdown-menu-account": () => import("@/registry/perception/examples/dropdown-menu-account"),
  "dropdown-menu-checkboxes": () => import("@/registry/perception/examples/dropdown-menu-checkboxes"),
  "dropdown-menu-checkboxes-icons": () => import("@/registry/perception/examples/dropdown-menu-checkboxes-icons"),
  "dropdown-menu-complex": () => import("@/registry/perception/examples/dropdown-menu-complex"),
  "dropdown-menu-demo": () => import("@/registry/perception/examples/dropdown-menu-demo"),
  "dropdown-menu-destructive": () => import("@/registry/perception/examples/dropdown-menu-destructive"),
  "dropdown-menu-icons": () => import("@/registry/perception/examples/dropdown-menu-icons"),
  "dropdown-menu-radio-group": () => import("@/registry/perception/examples/dropdown-menu-radio-group"),
  "dropdown-menu-radio-icons": () => import("@/registry/perception/examples/dropdown-menu-radio-icons"),
  "dropdown-menu-shortcuts": () => import("@/registry/perception/examples/dropdown-menu-shortcuts"),
  "dropdown-menu-submenu": () => import("@/registry/perception/examples/dropdown-menu-submenu"),
  "empty-avatar": () => import("@/registry/perception/examples/empty-avatar"),
  "empty-avatar-group": () => import("@/registry/perception/examples/empty-avatar-group"),
  "empty-background": () => import("@/registry/perception/examples/empty-background"),
  "empty-demo": () => import("@/registry/perception/examples/empty-demo"),
  "empty-input-group": () => import("@/registry/perception/examples/empty-input-group"),
  "empty-outline": () => import("@/registry/perception/examples/empty-outline"),
  "field-checkbox": () => import("@/registry/perception/examples/field-checkbox"),
  "field-choice-card": () => import("@/registry/perception/examples/field-choice-card"),
  "field-combobox": () => import("@/registry/perception/examples/field-combobox"),
  "field-demo": () => import("@/registry/perception/examples/field-demo"),
  "field-disabled": () => import("@/registry/perception/examples/field-disabled"),
  "field-dropdown": () => import("@/registry/perception/examples/field-dropdown"),
  "field-fieldset": () => import("@/registry/perception/examples/field-fieldset"),
  "field-group": () => import("@/registry/perception/examples/field-group"),
  "field-input": () => import("@/registry/perception/examples/field-input"),
  "field-popover": () => import("@/registry/perception/examples/field-popover"),
  "field-radio": () => import("@/registry/perception/examples/field-radio"),
  "field-responsive": () => import("@/registry/perception/examples/field-responsive"),
  "field-select": () => import("@/registry/perception/examples/field-select"),
  "field-slider": () => import("@/registry/perception/examples/field-slider"),
  "field-switch": () => import("@/registry/perception/examples/field-switch"),
  "field-textarea": () => import("@/registry/perception/examples/field-textarea"),
  "field-validation": () => import("@/registry/perception/examples/field-validation"),
  "input-badge": () => import("@/registry/perception/examples/input-badge"),
  "input-basic": () => import("@/registry/perception/examples/input-basic"),
  "input-button-group": () => import("@/registry/perception/examples/input-button-group"),
  "input-demo": () => import("@/registry/perception/examples/input-demo"),
  "input-disabled": () => import("@/registry/perception/examples/input-disabled"),
  "input-field": () => import("@/registry/perception/examples/input-field"),
  "input-field-group": () => import("@/registry/perception/examples/input-field-group"),
  "input-file": () => import("@/registry/perception/examples/input-file"),
  "input-grid": () => import("@/registry/perception/examples/input-grid"),
  "input-group-align": () => import("@/registry/perception/examples/input-group-align"),
  "input-group-button": () => import("@/registry/perception/examples/input-group-button"),
  "input-group-code": () => import("@/registry/perception/examples/input-group-code"),
  "input-group-demo": () => import("@/registry/perception/examples/input-group-demo"),
  "input-group-dropdown": () => import("@/registry/perception/examples/input-group-dropdown"),
  "input-group-icon": () => import("@/registry/perception/examples/input-group-icon"),
  "input-group-kbd": () => import("@/registry/perception/examples/input-group-kbd"),
  "input-group-password": () => import("@/registry/perception/examples/input-group-password"),
  "input-group-spinner": () => import("@/registry/perception/examples/input-group-spinner"),
  "input-group-text": () => import("@/registry/perception/examples/input-group-text"),
  "input-group-textarea": () => import("@/registry/perception/examples/input-group-textarea"),
  "input-group-tooltip": () => import("@/registry/perception/examples/input-group-tooltip"),
  "input-inline": () => import("@/registry/perception/examples/input-inline"),
  "input-invalid": () => import("@/registry/perception/examples/input-invalid"),
  "input-otp-alphanumeric": () => import("@/registry/perception/examples/input-otp-alphanumeric"),
  "input-otp-controlled": () => import("@/registry/perception/examples/input-otp-controlled"),
  "input-otp-demo": () => import("@/registry/perception/examples/input-otp-demo"),
  "input-otp-disabled": () => import("@/registry/perception/examples/input-otp-disabled"),
  "input-otp-form": () => import("@/registry/perception/examples/input-otp-form"),
  "input-otp-four-digits": () => import("@/registry/perception/examples/input-otp-four-digits"),
  "input-otp-invalid": () => import("@/registry/perception/examples/input-otp-invalid"),
  "input-otp-pattern": () => import("@/registry/perception/examples/input-otp-pattern"),
  "input-otp-separator": () => import("@/registry/perception/examples/input-otp-separator"),
  "input-required": () => import("@/registry/perception/examples/input-required"),
  "item-avatar": () => import("@/registry/perception/examples/item-avatar"),
  "item-demo": () => import("@/registry/perception/examples/item-demo"),
  "item-dropdown": () => import("@/registry/perception/examples/item-dropdown"),
  "item-group": () => import("@/registry/perception/examples/item-group"),
  "item-header": () => import("@/registry/perception/examples/item-header"),
  "item-icon": () => import("@/registry/perception/examples/item-icon"),
  "item-image": () => import("@/registry/perception/examples/item-image"),
  "item-link": () => import("@/registry/perception/examples/item-link"),
  "item-size": () => import("@/registry/perception/examples/item-size"),
  "item-variant": () => import("@/registry/perception/examples/item-variant"),
  "kbd-demo": () => import("@/registry/perception/examples/kbd-demo"),
  "kbd-group": () => import("@/registry/perception/examples/kbd-group"),
  "label-demo": () => import("@/registry/perception/examples/label-demo"),
  "label-field": () => import("@/registry/perception/examples/label-field"),
  "number-field-currency": () => import("@/registry/perception/examples/number-field-currency"),
  "number-field-demo": () => import("@/registry/perception/examples/number-field-demo"),
  "number-field-disabled": () => import("@/registry/perception/examples/number-field-disabled"),
  "number-field-invalid": () => import("@/registry/perception/examples/number-field-invalid"),
  "number-field-min-max": () => import("@/registry/perception/examples/number-field-min-max"),
  "number-field-percent": () => import("@/registry/perception/examples/number-field-percent"),
  "number-field-scrub": () => import("@/registry/perception/examples/number-field-scrub"),
  "popover-align": () => import("@/registry/perception/examples/popover-align"),
  "popover-demo": () => import("@/registry/perception/examples/popover-demo"),
  "popover-form": () => import("@/registry/perception/examples/popover-form"),
  "progress-controlled": () => import("@/registry/perception/examples/progress-controlled"),
  "progress-demo": () => import("@/registry/perception/examples/progress-demo"),
  "progress-indeterminate": () => import("@/registry/perception/examples/progress-indeterminate"),
  "progress-label": () => import("@/registry/perception/examples/progress-label"),
  "radio-group-card": () => import("@/registry/perception/examples/radio-group-card"),
  "radio-group-demo": () => import("@/registry/perception/examples/radio-group-demo"),
  "radio-group-description": () => import("@/registry/perception/examples/radio-group-description"),
  "radio-group-disabled": () => import("@/registry/perception/examples/radio-group-disabled"),
  "radio-group-fieldset": () => import("@/registry/perception/examples/radio-group-fieldset"),
  "radio-group-invalid": () => import("@/registry/perception/examples/radio-group-invalid"),
  "select-align-item": () => import("@/registry/perception/examples/select-align-item"),
  "select-demo": () => import("@/registry/perception/examples/select-demo"),
  "select-disabled": () => import("@/registry/perception/examples/select-disabled"),
  "select-groups": () => import("@/registry/perception/examples/select-groups"),
  "select-invalid": () => import("@/registry/perception/examples/select-invalid"),
  "select-scrollable": () => import("@/registry/perception/examples/select-scrollable"),
  "separator-demo": () => import("@/registry/perception/examples/separator-demo"),
  "separator-list": () => import("@/registry/perception/examples/separator-list"),
  "separator-menu": () => import("@/registry/perception/examples/separator-menu"),
  "separator-vertical": () => import("@/registry/perception/examples/separator-vertical"),
  "skeleton-avatar": () => import("@/registry/perception/examples/skeleton-avatar"),
  "skeleton-card": () => import("@/registry/perception/examples/skeleton-card"),
  "skeleton-demo": () => import("@/registry/perception/examples/skeleton-demo"),
  "skeleton-form": () => import("@/registry/perception/examples/skeleton-form"),
  "skeleton-table": () => import("@/registry/perception/examples/skeleton-table"),
  "skeleton-text": () => import("@/registry/perception/examples/skeleton-text"),
  "slider-controlled": () => import("@/registry/perception/examples/slider-controlled"),
  "slider-demo": () => import("@/registry/perception/examples/slider-demo"),
  "slider-disabled": () => import("@/registry/perception/examples/slider-disabled"),
  "slider-multiple": () => import("@/registry/perception/examples/slider-multiple"),
  "slider-range": () => import("@/registry/perception/examples/slider-range"),
  "slider-vertical": () => import("@/registry/perception/examples/slider-vertical"),
  "spinner-button": () => import("@/registry/perception/examples/spinner-button"),
  "spinner-demo": () => import("@/registry/perception/examples/spinner-demo"),
  "spinner-sizes": () => import("@/registry/perception/examples/spinner-sizes"),
  "switch-card": () => import("@/registry/perception/examples/switch-card"),
  "switch-demo": () => import("@/registry/perception/examples/switch-demo"),
  "switch-description": () => import("@/registry/perception/examples/switch-description"),
  "switch-disabled": () => import("@/registry/perception/examples/switch-disabled"),
  "switch-invalid": () => import("@/registry/perception/examples/switch-invalid"),
  "switch-sizes": () => import("@/registry/perception/examples/switch-sizes"),
  "table-actions": () => import("@/registry/perception/examples/table-actions"),
  "table-demo": () => import("@/registry/perception/examples/table-demo"),
  "table-footer": () => import("@/registry/perception/examples/table-footer"),
  "tabs-demo": () => import("@/registry/perception/examples/tabs-demo"),
  "tabs-disabled": () => import("@/registry/perception/examples/tabs-disabled"),
  "tabs-icons": () => import("@/registry/perception/examples/tabs-icons"),
  "tabs-line": () => import("@/registry/perception/examples/tabs-line"),
  "tabs-vertical": () => import("@/registry/perception/examples/tabs-vertical"),
  "textarea-button": () => import("@/registry/perception/examples/textarea-button"),
  "textarea-counter": () => import("@/registry/perception/examples/textarea-counter"),
  "textarea-demo": () => import("@/registry/perception/examples/textarea-demo"),
  "textarea-disabled": () => import("@/registry/perception/examples/textarea-disabled"),
  "textarea-field": () => import("@/registry/perception/examples/textarea-field"),
  "textarea-invalid": () => import("@/registry/perception/examples/textarea-invalid"),
  "textarea-submit": () => import("@/registry/perception/examples/textarea-submit"),
  "toggle-demo": () => import("@/registry/perception/examples/toggle-demo"),
  "toggle-disabled": () => import("@/registry/perception/examples/toggle-disabled"),
  "toggle-group-custom": () => import("@/registry/perception/examples/toggle-group-custom"),
  "toggle-group-demo": () => import("@/registry/perception/examples/toggle-group-demo"),
  "toggle-group-disabled": () => import("@/registry/perception/examples/toggle-group-disabled"),
  "toggle-group-outline": () => import("@/registry/perception/examples/toggle-group-outline"),
  "toggle-group-sizes": () => import("@/registry/perception/examples/toggle-group-sizes"),
  "toggle-group-spacing": () => import("@/registry/perception/examples/toggle-group-spacing"),
  "toggle-group-vertical": () => import("@/registry/perception/examples/toggle-group-vertical"),
  "toggle-outline": () => import("@/registry/perception/examples/toggle-outline"),
  "toggle-sizes": () => import("@/registry/perception/examples/toggle-sizes"),
  "toggle-with-text": () => import("@/registry/perception/examples/toggle-with-text"),
  "tooltip-demo": () => import("@/registry/perception/examples/tooltip-demo"),
  "tooltip-disabled": () => import("@/registry/perception/examples/tooltip-disabled"),
  "tooltip-shortcut": () => import("@/registry/perception/examples/tooltip-shortcut"),
  "tooltip-side": () => import("@/registry/perception/examples/tooltip-side"),
};

type ExampleModule = { default: ComponentType };

const loaded = new Map<string, ExampleModule>();

/**
 * Loads an example. One that has already loaded resolves synchronously, so React renders it in
 * the same pass instead of leaving a placeholder that streams in later.
 */
function load(name: string): Promise<ExampleModule> {
  const done = loaded.get(name);
  if (done) return { then: (resolve: (module: ExampleModule) => void) => resolve(done) } as Promise<ExampleModule>;
  return exampleLoaders[name]().then((module) => {
    loaded.set(name, module);
    return module;
  });
}

/** Starts loading an example's code ahead of the page that shows it, e.g. when its link is hovered. */
export function preloadExample(name: string) {
  if (exampleLoaders[name] && !loaded.has(name)) void load(name).catch(() => {});
}

let serverWarm = false;

/**
 * The server builds every page, so its first render starts loading every example; by the time
 * later pages render their previews, they're ready and go straight into the HTML. Browsers load
 * only what a page shows. It starts on render, not import, so importing this file does no work.
 */
function warmServer() {
  if (serverWarm || typeof window !== "undefined") return;
  serverWarm = true;
  for (const name of Object.keys(exampleLoaders)) void load(name).catch(() => {});
}

// lazy() loads nothing until the example renders, so wrapping every example up front is free.
const examples = Object.fromEntries(Object.keys(exampleLoaders).map((name) => [name, lazy(() => load(name))]));

/**
 * A registry example by name. There's deliberately no Suspense boundary here: React streams a
 * boundary's content separately and reveals it later, even when it's ready. The server has every
 * example loaded, so it renders straight into the HTML; in the browser, an example whose code
 * hasn't arrived pauses hydration (its HTML stays on screen) or holds the navigation until it has.
 */
export function RegistryExample({ name }: { name: string }) {
  warmServer();
  const Example = examples[name];
  if (!Example) throw new Error(`No example named "${name}" in the registry index.`);
  return <Example />;
}
