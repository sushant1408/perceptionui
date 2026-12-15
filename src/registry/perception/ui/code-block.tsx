"use client";

import { Check, Copy } from "lucide-react";
import { useEffect, useRef, useState, type ComponentProps, type CSSProperties } from "react";
import type { HighlighterCore, ThemedToken } from "shiki/core";
import { Button } from "@/registry/perception/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/registry/perception/ui/tabs";
import { cn } from "@/registry/perception/lib/utils";

export interface CodeBlockOwnProps {
  /** The source to show. Copy writes exactly this. */
  code: string;
  /**
   * The language Shiki highlights it as. An unknown one shows the code plain.
   * @defaultValue "tsx"
   */
  lang?: string;
  /** A file name for the header. Without one, the copy button floats in the corner. */
  filename?: string;
  /** Number the lines. The numbers are never read out or copied. */
  lineNumbers?: boolean;
  /** Lines to mark, counted from 1: numbers, or ranges like `"6-8"`. */
  highlightLines?: readonly (number | string)[];
  /** Wrap long lines instead of scrolling sideways. */
  wrap?: boolean;
  /**
   * Show the copy button.
   * @defaultValue true
   */
  copy?: boolean;
}

/** The line numbers in `lines`, with `"4-6"` meaning 4, 5 and 6. Anything that isn't a line is skipped. */
export function parseLineRanges(lines: readonly (number | string)[]): Set<number> {
  const result = new Set<number>();
  const isLine = (n: number) => Number.isInteger(n) && n >= 1;
  for (const entry of lines) {
    const match = String(entry).trim().match(/^(\d+)(?:-(\d+))?$/);
    if (!match) continue;
    const start = Number(match[1]);
    const end = match[2] === undefined ? start : Number(match[2]);
    if (!isLine(start) || !isLine(end) || end < start) continue;
    for (let line = start; line <= end; line++) result.add(line);
  }
  return result;
}

// One highlighter for the page, made on first use. Themes and each language load only when needed.
let highlighter: Promise<HighlighterCore> | undefined;

async function tokenize(code: string, lang: string): Promise<ThemedToken[][] | null> {
  const [{ createHighlighterCore }, { createJavaScriptRegexEngine }, { bundledLanguages }, { bundledThemes }] = await Promise.all([
    import("shiki/core"),
    import("shiki/engine/javascript"),
    import("shiki/langs"),
    import("shiki/themes"),
  ]);
  const load = bundledLanguages[lang as keyof typeof bundledLanguages];
  if (!load) return null;
  highlighter ??= createHighlighterCore({
    engine: createJavaScriptRegexEngine(),
    themes: [bundledThemes["github-light"], bundledThemes["github-dark"]],
    langs: [],
  });
  const shiki = await highlighter;
  await shiki.loadLanguage(load);
  return shiki.codeToTokens(code, { lang, themes: { light: "github-light", dark: "github-dark" }, defaultColor: false }).tokens;
}

/** Shiki's tokens for `code`, or null until they're ready (and for good if the language is unknown). */
function useTokens(code: string, lang: string) {
  const [result, setResult] = useState<{ code: string; lang: string; tokens: ThemedToken[][] | null }>();
  useEffect(() => {
    let live = true;
    tokenize(code, lang).then(
      (tokens) => live && setResult({ code, lang, tokens }),
      () => live && setResult({ code, lang, tokens: null }),
    );
    return () => {
      live = false;
    };
  }, [code, lang]);
  return result && result.code === code && result.lang === lang ? result.tokens : null;
}

function CopyButton({ code, className }: { code: string; className?: string }) {
  const [copied, setCopied] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  useEffect(() => () => clearTimeout(timer.current), []);

  const copy = () => {
    // Starting from a resolved promise turns a missing clipboard (plain http, some webviews) into
    // a rejection rather than a throw.
    Promise.resolve()
      .then(() => navigator.clipboard.writeText(code))
      .then(
      () => {
        setCopied(true);
        clearTimeout(timer.current);
        timer.current = setTimeout(() => setCopied(false), 1500);
      },
      // Refused, or no clipboard at all: claim nothing.
      () => {},
    );
  };

  return (
    <>
      <Button
        data-slot="code-block-copy"
        variant="ghost"
        size="icon-sm"
        aria-label="Copy code"
        onClick={copy}
        className={cn("text-muted-foreground hover:text-foreground", className)}
      >
        {copied ? <Check aria-hidden /> : <Copy aria-hidden />}
      </Button>
      <span aria-live="polite" className="sr-only">
        {copied ? "Copied" : ""}
      </span>
    </>
  );
}

/**
 * Highlighted code in a card, with a copy button, optional file name, line numbers and marked
 * lines. It renders plain first and colors in once Shiki has loaded, so nothing shifts.
 */
function CodeBlock({
  code,
  lang = "tsx",
  filename,
  lineNumbers = false,
  highlightLines,
  wrap = false,
  copy = true,
  className,
  ...props
}: CodeBlockOwnProps & ComponentProps<"figure">) {
  // A trailing newline ends the last line rather than starting an empty one.
  const source = code.replace(/\n$/, "");
  const tokens = useTokens(source, lang);
  const lines = source.split("\n");
  const marked = parseLineRanges(highlightLines ?? []);

  return (
    <figure
      data-slot="code-block"
      className={cn(
        "relative overflow-hidden rounded-xl border bg-card text-card-foreground",
        // Written out in full: Tailwind only generates classes it can read in the source.
        "outline-1 -outline-offset-1 outline-transparent transition-[outline-color,box-shadow] duration-150 ease-out",
        "has-[[data-slot=code-block-pre]:focus-visible]:outline-ring has-[[data-slot=code-block-pre]:focus-visible]:ring-2 has-[[data-slot=code-block-pre]:focus-visible]:ring-ring/20",
        className,
      )}
      {...props}
    >
      {filename ? (
        <figcaption
          data-slot="code-block-header"
          className="flex h-10 items-center justify-between gap-2 border-b ps-4 pe-1.5 text-[13px] text-muted-foreground"
        >
          <span className="truncate font-mono">{filename}</span>
          {copy && <CopyButton code={code} />}
        </figcaption>
      ) : (
        copy && <CopyButton code={code} className="absolute end-1.5 top-1.5 z-10 bg-card" />
      )}
      <pre
        data-slot="code-block-pre"
        // A block that scrolls sideways is a tab stop, so the keyboard can scroll it too.
        tabIndex={wrap ? undefined : 0}
        className={cn(
          "py-3 font-mono text-[13px] leading-6 outline-none",
          wrap ? "whitespace-pre-wrap break-words" : "overflow-x-auto",
          // The floating copy button sits in the top corner; lines stop short of it.
          !filename && copy && "pe-9",
        )}
      >
        <code className={cn("grid", !wrap && "w-max min-w-full")}>
          {lines.map((line, index) => {
            const number = index + 1;
            return (
              <span
                key={index}
                data-slot="code-block-line"
                data-highlighted={marked.has(number) ? "" : undefined}
                className="flex min-h-6 border-s-2 border-transparent pe-4 data-highlighted:border-primary data-highlighted:bg-muted/60"
              >
                {lineNumbers && (
                  <span
                    data-slot="code-block-line-number"
                    aria-hidden="true"
                    className="w-10 shrink-0 pe-4 text-end text-muted-foreground/60 tabular-nums select-none"
                  >
                    {number}
                  </span>
                )}
                <span className={cn("min-w-0", lineNumbers ? "ps-0" : "ps-4")}>
                  {tokens?.[index]
                    ? tokens[index].map((token, at) => (
                        <span
                          key={at}
                          style={token.htmlStyle as CSSProperties}
                          className="text-(--shiki-light) dark:text-(--shiki-dark)"
                        >
                          {token.content}
                        </span>
                      ))
                    : line}
                </span>
              </span>
            );
          })}
        </code>
      </pre>
    </figure>
  );
}

export interface CodeBlockTabsOwnProps extends Omit<CodeBlockOwnProps, "code" | "lang" | "filename"> {
  /** One tab per file: its label, code and language. */
  items: readonly { label: string; code: string; lang: string }[];
}

/** Several files in one card, a tab for each. */
function CodeBlockTabs({
  items,
  lineNumbers,
  wrap,
  copy,
  highlightLines,
  className,
  ...props
}: CodeBlockTabsOwnProps & ComponentProps<"div">) {
  return (
    <div data-slot="code-block-tabs" className={cn("flex flex-col", className)} {...props}>
      <Tabs defaultValue={items[0]?.label}>
        <TabsList variant="line">
          {items.map((item) => (
            <TabsTrigger key={item.label} value={item.label} className="font-mono text-[13px]">
              {item.label}
            </TabsTrigger>
          ))}
        </TabsList>
        {items.map((item) => (
          <TabsContent key={item.label} value={item.label}>
            <CodeBlock
              code={item.code}
              lang={item.lang}
              lineNumbers={lineNumbers}
              wrap={wrap}
              copy={copy}
              highlightLines={highlightLines}
            />
          </TabsContent>
        ))}
      </Tabs>
    </div>
  );
}

export { CodeBlock, CodeBlockTabs };
