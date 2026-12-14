import { controlsLoaders, loadPanel } from "./customize/controls-index";
import { componentSlug, examplesForPage } from "./page-examples";
import { exampleLoaders, preloadExample } from "./registry-index";

/** Starts loading a docs page's demos and Customize panel, so its first render doesn't wait for them. */
export function preloadPage(href: string) {
  for (const name of examplesForPage(href, Object.keys(exampleLoaders))) preloadExample(name);
  const slug = componentSlug(href);
  if (slug && controlsLoaders[slug]) void loadPanel(slug).catch(() => {});
}
