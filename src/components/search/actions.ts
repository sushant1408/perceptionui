import type { ThemeChoice } from "@/brand/theme";
import type { Manager } from "@/components/docs/package-manager";
import { REPOSITORY_URL } from "@/components/site/github-stars";

/** Something the search dialog can do besides open a search result. */
export type SiteAction = {
  id: string;
  group: "Go to" | "Actions";
  label: string;
  keywords: string[];
  /** One line for the preview panel. */
  hint: string;
  run:
    | { kind: "navigate"; href: string }
    | { kind: "theme"; choice: ThemeChoice }
    | { kind: "manager"; manager: Manager }
    | { kind: "external"; href: string };
};

const goTo = (id: string, label: string, href: string, hint: string, keywords: string[] = []): SiteAction => ({
  id,
  group: "Go to",
  label,
  keywords,
  hint,
  run: { kind: "navigate", href },
});

const theme = (choice: ThemeChoice, label: string, hint: string): SiteAction => ({
  id: `theme-${choice}`,
  group: "Actions",
  label,
  keywords: ["theme", "appearance", "mode"],
  hint,
  run: { kind: "theme", choice },
});

const manager = (name: Manager): SiteAction => ({
  id: `manager-${name}`,
  group: "Actions",
  label: name,
  keywords: ["package manager", "install"],
  hint: `Show install commands for ${name} on every page.`,
  run: { kind: "manager", manager: name },
});

export const SITE_ACTIONS: SiteAction[] = [
  goTo("goto-components", "Components", "/components", "Every component, grouped by what it does.", ["gallery"]),
  goTo("goto-text", "Text animations", "/text-animations", "Text that arrives, loops, swaps, counts and answers the pointer.", ["gallery", "motion"]),
  goTo("goto-utilities", "Utilities", "/utilities", "The pieces the components share, for your own work."),
  goTo("goto-favorites", "Favorites", "/favorites", "The components you saved, with one command to install them all.", ["saved", "hearts"]),
  goTo("goto-introduction", "Introduction", "/docs", "What PerceptionUI is and how it's built.", ["docs", "start"]),
  goTo("goto-installation", "Installation", "/docs/installation", "Set up your project, then add any component with one command.", ["setup", "start"]),
  goTo("goto-dark-mode", "Dark mode", "/docs/dark-mode", "Add a theme switch in your framework.", ["theme"]),
  theme("system", "System theme", "Follow the device's light or dark setting."),
  theme("light", "Light theme", "Use the light theme on this site."),
  theme("dark", "Dark theme", "Use the dark theme on this site."),
  manager("npm"),
  manager("pnpm"),
  manager("yarn"),
  manager("bun"),
  {
    id: "github",
    group: "Actions",
    label: "GitHub",
    keywords: ["source", "code", "repository", "star"],
    hint: "The source code, on GitHub.",
    run: { kind: "external", href: REPOSITORY_URL },
  },
  {
    id: "x",
    group: "Actions",
    label: "Follow on X",
    keywords: ["twitter", "sushant1408"],
    hint: "News about new components, from @sushant1408.",
    run: { kind: "external", href: "https://x.com/sushant1408" },
  },
  {
    id: "issue",
    group: "Actions",
    label: "Report an issue",
    keywords: ["bug", "feedback"],
    hint: "Found something broken? Tell us on GitHub.",
    run: { kind: "external", href: `${REPOSITORY_URL}/issues` },
  },
];

/** Lower case, accents dropped, so "theme" finds "Thème". */
const normalize = (text: string) => text.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();

/** The actions whose label or keywords hold every word typed. */
export function matchActions(query: string, actions: SiteAction[]): SiteAction[] {
  const words = normalize(query).split(/\s+/).filter(Boolean);
  if (words.length === 0) return actions;
  return actions.filter((action) => {
    const text = normalize([action.label, ...action.keywords].join(" "));
    return words.every((word) => text.includes(word));
  });
}
