export type Family = { name: string; line: string; slugs: string[] };

export type Group = { name: string; line: string; slugs: string[] };

/** Every background, by what it does, in gallery order. */
export const backgroundGroups: Group[] = [
  { name: "Light", line: "Color and light, moving slowly.", slugs: ["aurora", "silk", "caustics", "rays", "fluted", "beams", "liquid"] },
  { name: "Patterns", line: "A repeating mark that ripples, turns or grows.", slugs: ["field", "contours", "halftone", "waves", "pixels", "glyphs", "moire", "weave", "cubes", "strands", "compass"] },
  { name: "Scenes", line: "A small world going about its business.", slugs: ["flow", "rain", "constellation", "horizon", "starfield", "orbits", "sphere", "ripples", "flock", "resonance"] },
  { name: "Cursor trails", line: "Something the pointer leaves behind it.", slugs: ["tiles"] },
  { name: "Textures", line: "A surface with a grain to it.", slugs: ["grain", "dither", "matrix", "engrave"] },
  { name: "Physics", line: "Things that swing, fall and push back.", slugs: ["pendulum", "charge", "harp"] },
  { name: "Still", line: "Set once, with nothing moving.", slugs: ["dawn", "eclipse", "sweep", "slats", "arcs", "blueprint", "pinholes", "margins", "quilt", "paper", "mesh", "window", "ridges", "gels", "terrazzo", "scales", "loops", "brushed", "rosette", "wash", "gradient"] },
].map((group) => ({ ...group, slugs: group.slugs.map((name) => `${name}-background`) }));

/** Every component, by family. A test checks this covers the docs exactly, so a new component can't go missing. */
export const families: Family[] = [
  {
    name: "Inputs",
    line: "Every way to take an answer, from one keystroke to a whole color.",
    slugs: ["autocomplete", "calendar", "checkbox", "color-picker", "combobox", "date-picker", "editable", "field", "input", "input-group", "input-otp", "label", "number-field", "password-input", "radio-group", "rating", "select", "slider", "switch", "textarea", "theme-switcher", "toggle", "toggle-group"],
  },
  { name: "Buttons", line: "Buttons that feel pressed, groups that hold together.", slugs: ["button", "button-group", "copy-button", "kbd"] },
  {
    name: "Overlays",
    line: "Layers that grow out of what opened them, and get out of the way.",
    slugs: ["alert-dialog", "context-menu", "dialog", "drawer", "dropdown-menu", "hover-card", "popover", "sheet", "tooltip"],
  },
  { name: "Navigation", line: "Ways through, at every scale.", slugs: ["breadcrumb", "command", "menubar", "navigation-menu", "pagination", "sidebar", "tabs", "tree-view"] },
  { name: "Feedback", line: "Status that is clear at a glance and calm while it waits.", slugs: ["alert", "badge", "empty", "progress", "skeleton", "spinner", "toast"] },
  {
    name: "Display",
    line: "Structure and media, with nothing jumping as it loads.",
    slugs: ["accordion", "aspect-ratio", "avatar", "card", "carousel", "code-block", "collapsible", "highlight", "image", "item", "marquee", "resizable", "scroll-area", "separator", "table"],
  },
  { name: "Charts", line: "Data that tells its story as it arrives.", slugs: ["chart-area", "chart-bar", "chart-composed", "chart-funnel", "chart-line", "chart-pie", "chart-radar", "chart-radial", "chart-scatter"] },
  {
    name: "Backgrounds",
    line: "Light, pattern and motion that stay behind the content.",
    slugs: backgroundGroups.flatMap((group) => group.slugs),
  },
  { name: "Orbs", line: "Something to talk to, that shows it's listening.", slugs: ["pearl-orb", "ink-orb", "spool-orb", "quill-orb", "slice-orb"] },
];

/** The chart pages, one per chart type, in gallery order. */
export const chartSlugs = families.find((family) => family.name === "Charts")!.slugs;

/** The background pages, in gallery order. */
export const backgroundSlugs = families.find((family) => family.name === "Backgrounds")!.slugs;

/** The orb pages, in gallery order. */
export const orbSlugs = families.find((family) => family.name === "Orbs")!.slugs;

export type TextGroup = { name: "Entrances" | "Loops" | "Word swaps" | "Numbers" | "Pointer" | "Scroll"; line: string; slugs: string[] };

/** Every text animation, by what it does. Each one is its own component and page. */
export const textGroups: TextGroup[] = [
  { name: "Entrances", line: "Text that arrives, once.", slugs: ["rise-text", "mask-text", "blur-text", "wipe-text", "pop-text", "converge-text", "flip-text", "random-text", "halves-text", "typewriter-text", "scramble-text", "mark-text", "lines-text", "shear-text", "depth-text", "block-text", "focus-text", "ink-text", "embolden-text", "afterglow-text", "streak-text", "iris-text", "diagonal-text", "stack-text", "blinds-text", "grow-text", "read-along-text"] },
  { name: "Loops", line: "Text that keeps moving while it's on screen.", slugs: ["shine-text", "wave-text", "glitch-text", "circle-text", "aurora-text", "drift-text"] },
  { name: "Word swaps", line: "One word that cycles through a list.", slugs: ["slot-swap", "cube-swap", "blur-swap", "cascade-swap"] },
  { name: "Numbers", line: "Numbers that roll and count.", slugs: ["odometer", "count-up"] },
  { name: "Pointer", line: "Text that answers the pointer.", slugs: ["weight-text", "repel-text", "tilt-text", "roll-text", "cast-text", "underline-text"] },
  { name: "Scroll", line: "Text tied to the scrollbar.", slugs: ["scroll-reveal-text", "velocity-text"] },
];

export const textSlugs = textGroups.flatMap((group) => group.slugs);
