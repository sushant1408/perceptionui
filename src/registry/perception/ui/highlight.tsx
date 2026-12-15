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

/** The text's graphemes with their offsets; code points where the browser has no Intl.Segmenter. */
function graphemes(text: string): Iterable<{ segment: string; index: number }> {
  if (typeof Intl !== "undefined" && "Segmenter" in Intl) {
    return new Intl.Segmenter(undefined, { granularity: "grapheme" }).segment(text);
  }
  const all: { segment: string; index: number }[] = [];
  let index = 0;
  for (const segment of text) {
    all.push({ segment, index });
    index += segment.length;
  }
  return all;
}

/**
 * The text split into marked and unmarked parts. Each term is matched literally; overlapping and
 * touching matches merge into one part. An empty query gives the whole text, unmarked.
 */
export function highlightRanges(
  text: string,
  query: string | readonly string[],
  { caseSensitive = false, ignoreAccents = true }: HighlightOptions = {},
): Part[] {
  // Fold one grapheme (what a reader sees as one character) at a time: case, then accents, then
  // recompose. Recomposing keeps a Korean syllable one unit, so 가 never finds 강, and folding whole
  // graphemes means a mark can never split an accent or an emoji from the rest of its character.
  const fold = (grapheme: string) => {
    const cased = caseSensitive ? grapheme : grapheme.toLowerCase();
    return ignoreAccents ? cased.normalize("NFD").replace(/\p{M}/gu, "").normalize("NFC") : cased.normalize("NFC");
  };

  // Each folded unit remembers the grapheme it came from, so a match maps back to whole graphemes.
  let folded = "";
  const starts: number[] = [];
  const ends: number[] = [];
  for (const { segment, index } of graphemes(text)) {
    const piece = fold(segment);
    for (let i = 0; i < piece.length; i++) {
      starts.push(index);
      ends.push(index + segment.length);
    }
    folded += piece;
  }

  const terms = (typeof query === "string" ? [query] : [...query])
    .map((term) => Array.from(graphemes(term), ({ segment }) => fold(segment)).join(""))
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
