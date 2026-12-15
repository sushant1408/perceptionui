/**
 * Examples shown in a frame: each runs as its own page at /preview/<name>, so a page-sized
 * component (a sidebar pinned to the window, a shortcut that acts on the whole page) behaves as it
 * would in an app without touching the docs around it. The number is the frame's height in pixels.
 * The route, the preview and the docs test all read this list.
 */
export const framedExamples: Record<string, number> = {
  "navigation-menu-demo": 420,
};
