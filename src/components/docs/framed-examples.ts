/**
 * Examples shown in a frame: each runs as its own page at /preview/<name>, so a page-sized
 * component (a sidebar pinned to the window, a shortcut that acts on the whole page) behaves as it
 * would in an app without touching the docs around it. The number is the frame's height in pixels.
 * The route, the preview and the docs test all read this list.
 */
export const framedExamples: Record<string, number> = {
  "navigation-menu-demo": 420,
  "sidebar-demo": 640,
  "sidebar-usage": 420,
  "sidebar-controlled": 360,
  "sidebar-header": 420,
  "sidebar-footer": 420,
  "sidebar-content": 440,
  "sidebar-group": 480,
  "sidebar-menu": 420,
  "sidebar-menu-button": 540,
  "sidebar-menu-action": 420,
  "sidebar-menu-sub": 480,
  "sidebar-menu-badge": 420,
  "sidebar-menu-skeleton": 420,
  "sidebar-trigger": 360,
  "sidebar-rail": 380,
  "sidebar-inset": 420,
  "sidebar-floating": 440,
  "sidebar-offcanvas": 400,
};
