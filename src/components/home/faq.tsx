import Link from "next/link";
import type { ReactNode } from "react";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/registry/perception/ui/accordion";

const code = "rounded-sm bg-muted px-1 py-0.5 font-mono text-[0.85em] text-foreground";
const link = "font-medium text-foreground underline decoration-border underline-offset-4 transition-[text-decoration-color] duration-150 ease-out hover:decoration-brand";

const QUESTIONS: { value: string; question: string; answer: ReactNode }[] = [
  {
    value: "free",
    question: "Is it free to use?",
    answer: (
      <p>
        Yes. PerceptionUI is MIT licensed: copy it, change it and ship it in commercial work. The code you install lives
        in your project and is yours.
      </p>
    ),
  },
  {
    value: "needs",
    question: "What does my project need?",
    answer: (
      <p>
        React 19 and Tailwind CSS v4, with a shadcn-style theme: the standard color variables and dark mode on a{" "}
        <code className={code}>.dark</code> class. A project set up with <code className={code}>shadcn init</code>{" "}
        already has both, whether it runs on Next.js, Vite or anything else the shadcn CLI supports.
      </p>
    ),
  },
  {
    value: "install",
    question: "What happens when I install a component?",
    answer: (
      <p>
        The shadcn CLI copies its source into your project, installs the packages it needs and adds any shared helpers.
        A few components also use the <code className={code}>perceptionui</code> package for shared animations, and the
        CLI adds that too. The{" "}
        <Link href="/docs/installation" className={link}>
          installation guide
        </Link>{" "}
        covers doing it by hand.
      </p>
    ),
  },
  {
    value: "agents",
    question: "Can my AI agent install them?",
    answer: (
      <p>
        Yes. Agents such as Claude Code, Cursor and Codex can run the same command you would. Every docs page also has a
        Copy page button that hands an agent the whole page as Markdown.
      </p>
    ),
  },
  {
    value: "access",
    question: "Is it accessible?",
    answer: (
      <p>
        Every component is built on Base UI, so focus, keyboard support and screen reader announcements come handled.
        Touch targets are at least 44px, and every animation has a reduced-motion path.
      </p>
    ),
  },
  {
    value: "brand",
    question: "How do I make it match my brand?",
    answer: (
      <p>
        Every color is an OKLCH token in your own CSS, in light and dark. Change <code className={code}>--primary</code>{" "}
        and every component follows, the way the swatches at the top of this page recolor it.
      </p>
    ),
  },
];

/** The questions people ask before installing, answered from what the docs say. */
export function Faq() {
  return (
    <Accordion className="border-t border-border">
      {QUESTIONS.map(({ value, question, answer }) => (
        <AccordionItem key={value} value={value}>
          <AccordionTrigger className="py-5 text-base">{question}</AccordionTrigger>
          <AccordionContent className="text-base leading-relaxed text-pretty text-muted-foreground">{answer}</AccordionContent>
        </AccordionItem>
      ))}
    </Accordion>
  );
}
