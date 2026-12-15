import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/registry/perception/ui/accordion";

const items = [
  {
    value: "billing",
    question: "How does billing work?",
    answer: "You're billed at the start of each cycle for every seat in the workspace. Seats added mid-cycle are prorated.",
  },
  {
    value: "security",
    question: "Is my data secure?",
    answer: "Data is encrypted at rest and in transit, and backups are kept for 30 days in a second region.",
  },
  {
    value: "integration",
    question: "What tools does it work with?",
    answer: "GitHub, GitLab, Figma, Linear and Slack, plus anything that can call a webhook.",
  },
];

export default function AccordionBorders() {
  return (
    <Accordion defaultValue={["billing"]} className="max-w-lg rounded-xl border">
      {items.map((item) => (
        <AccordionItem key={item.value} value={item.value} className="px-4">
          <AccordionTrigger>{item.question}</AccordionTrigger>
          <AccordionContent>{item.answer}</AccordionContent>
        </AccordionItem>
      ))}
    </Accordion>
  );
}
