import { renderToStaticMarkup } from "react-dom/server";
import { expect, test } from "vitest";
import { formatStars, GitHubStarsLink, REPOSITORY_URL } from "./github-stars";

test("star counts read the way GitHub shows them", () => {
  expect(formatStars(7)).toBe("7");
  expect(formatStars(999)).toBe("999");
  expect(formatStars(1000)).toBe("1k");
  expect(formatStars(1234)).toBe("1.2k");
  expect(formatStars(12_345)).toBe("12.3k");
  expect(formatStars(1_250_000)).toBe("1.3m");
});

test("the link names the repository and its star count", () => {
  const html = renderToStaticMarkup(<GitHubStarsLink stars={1234} />);
  expect(html).toContain(`href="${REPOSITORY_URL}"`);
  expect(html).toContain('aria-label="PerceptionUI on GitHub, 1.2k stars"');
  expect(html).toContain(">1.2k<");
});

test("without a count it is a plain GitHub link", () => {
  const html = renderToStaticMarkup(<GitHubStarsLink stars={null} />);
  expect(html).toContain('aria-label="PerceptionUI on GitHub"');
  expect(html).not.toMatch(/stars/);
});
