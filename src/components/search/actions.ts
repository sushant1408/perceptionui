import type { ThemeChoice } from "@/brand/theme";
import type { Manager } from "@/components/docs/package-manager";
import { REPOSITORY_URL } from "@/lib/repository";

/** Something the search dialog can do besides open a search result. */
export type SiteAction = {
  id: string;
  group: "Go to" | "Theme" | "Package manager" | "Links";
  label: string;
  keywords: string[];
  /** A line under the label, for places to go. */
  description?: string;
  run:
    | { kind: "navigate"; href: string }
    | { kind: "theme"; choice: ThemeChoice }
    | { kind: "manager"; manager: Manager }
    | { kind: "external"; href: string };
};

const goTo = (id: string, label: string, href: string, description: string, keywords: string[] = []): SiteAction => ({
  id,
  group: "Go to",
  label,
  keywords,
  description,
  run: { kind: "navigate", href },
});

const theme = (choice: ThemeChoice, label: string): SiteAction => ({
  id: `theme-${choice}`,
  group: "Theme",
  label,
  keywords: ["theme", "appearance", "mode"],
  run: { kind: "theme", choice },
});

const manager = (name: Manager): SiteAction => ({
  id: `manager-${name}`,
  group: "Package manager",
  label: name,
  keywords: ["package manager", "install"],
  run: { kind: "manager", manager: name },
});

export const SITE_ACTIONS: SiteAction[] = [
  goTo("goto-components", "Components", "/components", "Every component, grouped by what it does.", ["gallery"]),
  goTo("goto-text", "Text animations", "/text-animations", "Text that arrives, loops, swaps, counts and answers the pointer.", ["gallery", "motion"]),
  goTo("goto-charts", "Charts", "/charts", "Every chart type, and which one fits your data.", ["gallery", "graphs", "data"]),
  goTo("goto-backgrounds", "Backgrounds", "/backgrounds", "Backgrounds that sit behind your content, moving or still.", ["gallery", "motion", "shaders", "gradients", "grids", "static"]),
  goTo("goto-gradient-generator", "Gradient generator", "/gradient-generator", "Drag colors into a background, then copy it as React or CSS.", ["tool", "maker", "mesh", "background", "css", "colors", "palette"]),
  goTo("goto-orbs", "Orbs", "/orbs", "Animated orbs for assistants, with an option to react to voice.", ["gallery", "motion", "voice", "ai"]),
  goTo("goto-utilities", "Utilities", "/utilities", "The pieces the components share, for your own work."),
  goTo("goto-favorites", "Favorites", "/favorites", "The components you saved, with one command to install them all.", ["saved", "hearts"]),
  goTo("goto-introduction", "Introduction", "/docs", "What PerceptionUI is and how it's built.", ["docs", "start"]),
  goTo("goto-installation", "Installation", "/docs/installation", "Set up your project, then add any component with one command.", ["setup", "start"]),
  goTo("goto-dark-mode", "Dark mode", "/docs/dark-mode", "Add a theme switch in your framework.", ["theme"]),
  theme("system", "System theme"),
  theme("light", "Light theme"),
  theme("dark", "Dark theme"),
  manager("npm"),
  manager("pnpm"),
  manager("yarn"),
  manager("bun"),
  {
    id: "github",
    group: "Links",
    label: "GitHub",
    keywords: ["source", "code", "repository", "star"],
    run: { kind: "external", href: REPOSITORY_URL },
  },
  {
    id: "x",
    group: "Links",
    label: "Follow on X",
    keywords: ["twitter", "sushant1408"],
    run: { kind: "external", href: "https://x.com/sushant1408" },
  },
  {
    id: "issue",
    group: "Links",
    label: "Report an issue",
    keywords: ["bug", "feedback"],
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
