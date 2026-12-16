/** Puts a page's address under its title, so each page in llms-full.txt says where it lives. */
export function withPageUrl(markdown: string, url: string): string {
  return markdown.replace(/^(# .+\n)/, `$1\nURL: ${url}\n`);
}
