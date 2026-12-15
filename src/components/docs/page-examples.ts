export function componentSlug(href: string) {
  return href.split(/[?#]/)[0].match(/^\/docs\/components\/([a-z0-9-]+)$/)?.[1];
}

/**
 * The examples a component page shows: the ones named after it. An example belongs to the longest
 * component name it starts with, so `button-group-demo` is Button Group's, not Button's.
 */
export function examplesForPage(href: string, names: readonly string[]) {
  const slug = componentSlug(href);
  if (!slug) return [];
  const components = names.filter((name) => name.endsWith("-demo")).map((name) => name.slice(0, -"-demo".length));
  const owner = (name: string) =>
    components.filter((component) => name.startsWith(`${component}-`)).sort((a, b) => b.length - a.length)[0];
  return names.filter((name) => owner(name) === slug);
}
