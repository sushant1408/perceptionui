# PerceptionUI

Components for people who notice. 66 React components built on [Base UI](https://base-ui.com) and [Tailwind CSS v4](https://tailwindcss.com). Every animation can be interrupted midway and has a reduced-motion version. Every color is an OKLCH token, checked for contrast in light and dark.

**[perceptionui.dev](https://perceptionui.dev)** · [Docs](https://perceptionui.dev/docs) · [Components](https://perceptionui.dev/components)

## Install a component

The shadcn CLI installs components from the PerceptionUI registry. It copies the source into your project, so it's yours to change.

```bash
npx shadcn@latest add https://perceptionui.dev/r/dialog.json
```

Every component's page shows its exact command, plus the full source if you'd rather copy it by hand.

### What your project needs

- React 19 and Tailwind CSS v4.
- A shadcn-style theme: the standard color variables, with dark mode on a `.dark` class. A project set up with `shadcn init` already has this.

### Shared utilities

Some components use shared Tailwind utilities: the Morph, the spinner, skeleton and marquee animations, and scroll fades. They ship in the [`perceptionui`](https://www.npmjs.com/package/perceptionui) package, which the CLI installs for you. Installing by hand, add it once and import it right after Tailwind:

```bash
npm install perceptionui
```

```css
@import "tailwindcss";
@import "perceptionui/tailwind.css";
```

## What's inside

- **Inputs:** Button, Input, Textarea, Select, Combobox, Checkbox, Radio Group, Switch, Slider, Date Picker, Color Picker, Theme Switcher and more.
- **Overlays:** Dialog, Alert Dialog, Drawer, Sheet, Popover, Tooltip, Hover Card, Dropdown and Context Menus.
- **Display and feedback:** Card, Table, Avatar, Badge, Alert, Progress, Skeleton, Spinner, Empty, Toast.
- **Navigation and layout:** Sidebar, Tabs, Accordion, Navigation Menu, Breadcrumb, Pagination, Carousel, Marquee, Tree View, Resizable, Menubar, Command.

Browse them all, live, at [perceptionui.dev/components](https://perceptionui.dev/components). For dark mode in Next.js, React Router, Vite, TanStack Start or Astro, see the [Dark mode guides](https://perceptionui.dev/docs/dark-mode).

## Running the site locally

This repo is the documentation site and the component registry. It needs Node.js and [pnpm](https://pnpm.io).

```bash
pnpm install
pnpm dev
```

Then open http://localhost:3000. Component sources live in `src/registry/perception`, and the docs pages in `content/docs`.

Each component page's share image shows a screenshot of its demo. After adding a component or changing how one looks, retake its screenshot with the dev server running, then commit the PNG in `src/components/og/shots`:

```bash
pnpm og:shots dialog
```

Leave out the name to retake every component. The script uses your installed Google Chrome.

## Issues

Found a bug, or want a component that isn't here? [Open an issue](https://github.com/sushant1408/perceptionui/issues).

## License

[MIT](LICENSE)
