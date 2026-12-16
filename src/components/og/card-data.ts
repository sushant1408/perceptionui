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
