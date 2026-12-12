# Component Documentation - Design

**Status:** Awaiting approval
**Date:** 2026-12-10
**Builds on:** [brand identity](2026-12-10-brand-identity-design.md) (tokens, themes, logo, theme toggle)

## Intent

PerceptionUI is a copy-paste React component library whose promise is that websites should not be boring: every detail and every interaction should earn attention. Before the first real component is built, the site needs a documentation system, so that every component ships with its page from day one instead of having docs written after the fact.

The reader is a developer deciding whether to copy a PerceptionUI component into their own project. The page has to let them see it, play with it, understand its parts, and install it in one command. Because the library sells attention to detail, the docs must themselves be detailed: code shown must be the code that runs, props must be complete, and the docs must meet the accessibility bar they describe.

## Goals

1. Documentation lives inside the existing Next.js app at `perceptionui.dev/docs`, built with **Fumadocs**, using its **Base UI edition** (`fumadocs-ui@npm:@fumadocs/base-ui`) so the docs' own menus, tabs and search sit on the same primitives as the components.
2. The docs look like perceptionui.dev, not like a stock docs theme: brand tokens in both themes, the PerceptionUI logo and existing theme toggle in the docs navigation, dark by default.
3. **Registry-first, one source of truth.** Every component and every demo is a real file in a registry. Docs pages refer to registry items by name. The live preview, the Code tab, the copyable source, the API table and the CLI install all come from those same files.
4. Every component page follows the approved anatomy below.
5. The registry is built into shadcn-format JSON served at `https://perceptionui.dev/r/<name>.json`, so `npx shadcn@latest add https://perceptionui.dev/r/<name>.json` installs a component.
6. One real component, **Dialog**, is designed, built and documented end to end as the pilot, exercising every section of the page, so the system is proven before more components are built on it.

## Non-goals

- Storybook or any separate component workshop.
- A separate docs app or monorepo (`apps/www` + `packages/ui`). Rejected in Approaches.
- Versioned docs, translations, or a blog.
- Sections for blocks, templates and backgrounds (they come later; the information architecture should leave room for them, nothing more).
- A PerceptionUI theme that installs into consumers' projects. Components use the consumer's shadcn theme instead (see Color tokens in components).
- A paid or "Pro" tier, upsells, or promo blocks.
- An npm package.

## Anti-goals (would be failures even if everything technically works)

- Code in the Code tab or the install that differs from what the preview runs.
- A docs area that looks like default Fumadocs (its neutral or purple presets) instead of PerceptionUI.
- Two theme systems fighting: a flash of the wrong theme, the docs and the homepage disagreeing about the theme, or two toggles.
- Docs pages that fail the accessibility they document (keyboard, focus, contrast, reduced motion).
- Prop tables that drift from the component's actual props.
- Heavy client JavaScript on every docs page because of the Customize panel or previews.

## Constraints

- **Stack (existing):** Next.js 16.5.1 App Router with `cacheComponents: true` and `partialPrefetching: true`, React 19.3.1, Tailwind CSS 4.3.3, TypeScript strict, pnpm 10.26, Node 24, `src/` directory with `@/*` → `./src/*`. Per `AGENTS.md`, read the relevant guide in `node_modules/next/dist/docs/` before using Next APIs; this Next version differs from training data.
- **Versions found today:** `fumadocs-core` / `fumadocs-ui` / `@fumadocs/base-ui` 16.20.3 (peer: `next` 16.x, React ≥19.2), `fumadocs-mdx` 16.1.1, `fumadocs-typescript` 5.6.5, `@base-ui/react` 1.9.0, `shadcn` CLI 4.24.1. Fumadocs' compatibility with `cacheComponents` was not confirmed by its docs; the builder must check it early.
- **Theme (existing):** `<html data-theme="dark">` by default, set before paint by an inline head script (`src/brand/theme.ts`); light only when chosen and stored. Fumadocs normally runs its own `next-themes` provider driven by a `dark` class; that provider must be disabled (`<RootProvider theme={{ enabled: false }}>`) and every Fumadocs surface must follow `data-theme`.
- **Colors (existing):** OKLCH only, no hex in CSS. Role tokens in `src/app/globals.css` (`bg`, `surface`, `raised`, `border`, `fg`, `muted`, `subtle`, `accent`, `accent-hover`, `on-accent`, `accent-fg`, `accent-tint`, `focus`, `logo-front`, `logo-back`), exposed as Tailwind colors. The `src/brand/tokens.test.ts` contrast tests must keep passing and should cover any new text-on-surface pairing the docs introduce.
- **Motion (existing):** every animation has a `prefers-reduced-motion` path; hover motion only on fine pointers.
- **Tests (existing):** Vitest 4 in the node environment, markup tested with `react-dom/server`. Keep `pnpm test`, `tsc --noEmit`, ESLint and `pnpm build` green.
- **Static:** docs pages and registry JSON should be statically generated.

## Approaches considered

| | Approach | Trade-off |
|---|---|---|
| **A (chosen)** | **Registry-first.** Components and demos are real files in a shadcn-format registry. Docs pages name a demo; the page renders it and reads its source for the Code tab. API tables are generated from TypeScript types. The registry build produces the CLI install. | About a day more setup before the first page; every component needs a demo, a controls file and typed, commented props. In return nothing can drift, and the CLI install falls out of the docs work. |
| B | **Inline MDX.** Demo JSX and code blocks written by hand in each page, props tables typed by hand. | Fastest start, but shown code and running code are two copies that drift, tables go stale, and the CLI install becomes a separate project later. Contradicts "every detail matters". |
| C | **Separate docs app in a monorepo.** | What shadcn does, justified by a published package and multiple apps. Here it is one site and copy-paste components: plumbing with no payoff. |

The user picked **A**.

## Decided design

### Docs site

- **Layout (user's decision):** Fumadocs' standard `DocsLayout` and page frame, fully themed with PerceptionUI's colors, type, logo and toggle. No bespoke sidebar or header in this project; revisit only if it reads as generic.
- Fumadocs (Base UI edition) mounted at `/docs` inside the existing app, MDX content in the repo, Fumadocs' built-in search via its search route.
- Fumadocs' theme provider disabled; the existing `ThemeToggle` and `Logo` appear in the docs navigation. Fumadocs' color variables (`--color-fd-background`, `--color-fd-foreground`, `--color-fd-muted`, `--color-fd-muted-foreground`, `--color-fd-card`, `--color-fd-popover`, `--color-fd-border`, `--color-fd-primary`, `--color-fd-primary-foreground`, `--color-fd-accent`, `--color-fd-ring`, and the rest of the set) point at the PerceptionUI role tokens, per theme, keyed off `data-theme`.
- Starting pages besides the pilot component: an **Introduction** (what PerceptionUI is and its philosophy) and an **Installation** page (prerequisites and how the CLI install works).
- The homepage stays as it is apart from linking to `/docs` from the header.

### Component page anatomy (approved by the user)

In order, top to bottom:

1. **Header:** component name, one-sentence description, a link to the Base UI primitive it builds on (when it builds on one), and a **Copy page** button that copies the page as Markdown.
2. **Preview:** `Preview | Code` tabs; full-width stage on the page background; a **replay** button for components with entrance motion. The Code tab shows the demo file's exact source.
3. **Customize panel** beside the preview (React Bits-style): controls (select, segmented, toggle, slider, text) that change the live preview's props. The code shown for the customized state updates with it. Defined per component by a small controls file next to the demo.
4. **Installation:** `CLI | Manual` tabs. CLI shows the `shadcn add` command with `pnpm | npm | yarn | bun` tabs. Manual shows the dependency install line and the full component source with a copy button.
5. **Usage:** the import lines and the smallest working example.
6. **Composition:** a tree of the component's parts (for example `Dialog › Trigger, Content › Title, Description, Close`). Only for compound components.
7. **Examples:** each with its own heading, preview and code.
8. **API reference:** one table per part, columns **Prop | Type | Default | Description**, generated from the component's TypeScript props and their JSDoc comments (`fumadocs-typescript` or equivalent), not typed by hand. **Scope (my call):** a table lists the props PerceptionUI defines or changes; props passed straight through to Base UI are not expanded, and the table ends with a link to that part's Base UI API reference. Prop types are written so the PerceptionUI-owned props are a distinct type the generator can read.
9. **Accessibility:** the keyboard interactions, and which behaviors Base UI already provides versus what PerceptionUI adds.
10. **Footer:** related components, previous / next, and the on-page table of contents.

### Color tokens in components (user's decision)

- Components are written against **shadcn's standard token names** (`background`, `foreground`, `card`, `popover`, `primary`, `primary-foreground`, `secondary`, `muted`, `muted-foreground`, `accent`, `accent-foreground`, `destructive`, `border`, `input`, `ring`, with their Tailwind utilities such as `bg-primary`, `text-muted-foreground`) and the **`.dark` class** convention for dark mode. Pasted into any shadcn project they work at once and take on that project's colors.
- perceptionui.dev defines those names by mapping them to the PerceptionUI role tokens in both themes, so previews look like PerceptionUI. The contrast tests in `src/brand/tokens.test.ts` cover the mapped pairs (for example `primary-foreground` on `primary`, `muted-foreground` on `background`, `card` and `popover`).
- The site keeps `data-theme` as its source of truth, and the theme script and `applyTheme` also set or remove the `dark` class on `<html>` so components' `dark:` styles follow it (my call). No flash, one toggle.
- Components never use `data-theme` selectors. Anything a component needs beyond utilities (for example entrance keyframes) ships inside its own registry item, so an install is self-contained.

### Pilot: Dialog (user's decision)

- Built on Base UI's Dialog (`@base-ui/react`): compound parts, entrance and exit motion, focus management, so it exercises every page section, including Composition, replay and Accessibility.
- Its look, motion and props API are designed inside this project through a short prototype round with the user (several directions behind a picker, as with the logo), before its page is built. The chosen values are recorded like the logo decision.

### Registry

- A shadcn-format `registry.json` at the repo root listing every item. Components are `registry:ui` items; demos and examples are `registry:example` items; shared helpers (for example a `cn` class-merging utility) are their own items and listed as `registryDependencies`.
- The registry build (`shadcn build`) writes JSON that the site serves at `/r/<name>.json`, regenerated as part of the normal build so it cannot go stale.
- Docs pages refer to items by name (for example `<ComponentPreview name="dialog-demo" />`), never by pasting code.

### Customize panel

- Each component's controls file declares its controls and the prop each one drives, with the default value matching the component's default. The panel renders those controls, passes the values to the preview, and produces the matching code snippet.
- **What code it shows (my call):** the Code tab always shows the demo file's exact source and never changes. The Customize panel has its own short snippet under its controls: the component's usage line with the non-default props the reader chose (for example `<Dialog size="lg" dismissible={false}>`), generated from the controls file. With every control at its default, the snippet must equal the corresponding usage in the demo file; a test checks this.
- The panel is a client component; everything else on the page stays server-rendered.
- Keyboard and screen-reader accessible; controls built on Base UI primitives in the PerceptionUI style.

## If Fumadocs conflicts with the current Next config (my call)

Check compatibility first, before any other docs work. If Fumadocs breaks under `cacheComponents` or `partialPrefetching`, give way in this order: turn off the conflicting Next option (the site is static, so the cost is small); then switch from the Base UI edition to stock `fumadocs-ui`. Leaving Fumadocs is not a builder decision: stop and ask.

## Left to the builder

- Exact folder layout for registry source, demos and controls files, and the MDX component names beyond `ComponentPreview`.
- How Fumadocs' `dark:` styling is made to follow `data-theme` (for example a custom variant, mapping variables per theme, or the theme script also setting a class), as long as one theme system remains and both themes are verified.
- How the Copy page Markdown is produced (Fumadocs' LLM text helpers or equivalent).
- Whether `next.config.ts` needs to become ESM `.mjs` for `fumadocs-mdx`.
- Search configuration details.
- Tests: at minimum that the shown code equals the demo file, that every registry item's JSON builds and lists its dependencies, that the theme is applied to docs surfaces, and contrast for any new token pairing.
