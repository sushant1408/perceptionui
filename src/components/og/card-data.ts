export type Section = "Component" | "Utility" | "Dark mode" | "Docs";

/** What one share card says. `shot` names a screenshot in ./shots; `home` sets the home line. */
export type CardData = {
  title: string;
  description?: string;
  section?: Section;
  address: string;
  shot?: string;
  home?: boolean;
};

const SECTIONS: Record<string, Section> = { components: "Component", utilities: "Utility", "dark-mode": "Dark mode" };

/** The card for a docs page, from its slugs and frontmatter. */
export function cardData(slugs: string[], { title, description }: { title: string; description?: string }): CardData {
  const card: CardData = {
    title,
    description,
    section: SECTIONS[slugs[0]] ?? "Docs",
    address: ["perceptionui.dev/docs", ...slugs].join("/"),
  };
  if (slugs[0] === "components" && slugs[1]) card.shot = slugs[1];
  return card;
}

/** Geist SemiBold at -0.04em tracking runs 0.47 to 0.50em a letter in the cards; 0.53 leaves a margin. */
const LETTER = 0.53;

/** The title's font size: `max`, or smaller when its longest word wouldn't fit `width` on one line. */
export function titleSize(title: string, { max, width }: { max: number; width: number }): number {
  const longest = Math.max(...title.split(/\s+/).map((word) => word.length));
  return Math.min(max, Math.floor(width / (longest * LETTER)));
}
