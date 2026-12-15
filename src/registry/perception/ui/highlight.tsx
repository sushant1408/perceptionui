import type { ComponentProps } from "react";
import { cn } from "@/registry/perception/lib/utils";

export interface HighlightOptions {
  /**
   * Match upper and lower case exactly.
   * @defaultValue false
   */
  caseSensitive?: boolean;
  /**
   * Match letters with and without accents alike, so "cafe" finds "Café".
   * @defaultValue true
   */
  ignoreAccents?: boolean;
}

export interface HighlightOwnProps extends HighlightOptions {
  /** The text to show. */
  text: string;
  /** The term or terms to mark. Matched literally, never as a pattern. */
  query: string | readonly string[];
  /** Classes added to each mark, to restyle the highlight. */
  markClassName?: string;
}

type Part = { text: string; match: boolean };

/**
 * The text split into marked and unmarked parts. Each term is matched literally; overlapping and
 * touching matches merge into one part. An empty query gives the whole text, unmarked.
 */
export function highlightRanges(
  text: string,
  query: string | readonly string[],
  { caseSensitive = false, ignoreAccents = true }: HighlightOptions = {},
): Part[] {
  const fold = (character: string) => {
    const cased = caseSensitive ? character : character.toLowerCase();
    return ignoreAccents ? cased.normalize("NFD").replace(/\p{M}/gu, "") : cased;
  };

  // Fold one character at a time, remembering where each folded unit came from, so a match in the
  // folded text maps back to the original characters, accents included.
  let folded = "";
  const starts: number[] = [];
  const ends: number[] = [];
  let at = 0;
  for (const character of text) {
    const piece = fold(character);
    for (let i = 0; i < piece.length; i++) {
      starts.push(at);
      ends.push(at + character.length);
    }
    folded += piece;
    at += character.length;
  }

  const terms = (typeof query === "string" ? [query] : [...query])
    .map((term) => Array.from(term, fold).join(""))
    .filter((term) => term.trim() !== "");

  const ranges: [number, number][] = [];
  for (const term of terms) {
    for (let found = folded.indexOf(term); found !== -1; found = folded.indexOf(term, found + 1)) {
      ranges.push([starts[found], ends[found + term.length - 1]]);
    }
  }
  if (ranges.length === 0) return [{ text, match: false }];

  ranges.sort((a, b) => a[0] - b[0]);
  const merged: [number, number][] = [];
  for (const [start, end] of ranges) {
    const last = merged.at(-1);
    if (last && start <= last[1]) last[1] = Math.max(last[1], end);
    else merged.push([start, end]);
  }

  const parts: Part[] = [];
  let cursor = 0;
  for (const [start, end] of merged) {
    if (start > cursor) parts.push({ text: text.slice(cursor, start), match: false });
    parts.push({ text: text.slice(start, end), match: true });
    cursor = end;
  }
  if (cursor < text.length) parts.push({ text: text.slice(cursor), match: false });
  return parts;
}

/** Text with every match of `query` marked, for search results and filtered lists. */
function Highlight({
  text,
  query,
  caseSensitive,
  ignoreAccents,
  markClassName,
  className,
  ...props
}: HighlightOwnProps & Omit<ComponentProps<"span">, "children">) {
  return (
    <span data-slot="highlight" className={className} {...props}>
      {highlightRanges(text, query, { caseSensitive, ignoreAccents }).map((part, index) =>
        part.match ? (
          <mark
            key={index}
            data-slot="highlight-mark"
            className={cn("rounded-[2px] bg-primary/25 text-foreground", markClassName)}
          >
            {part.text}
          </mark>
        ) : (
          part.text
        ),
      )}
    </span>
  );
}

export { Highlight };
