import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/registry/perception/ui/accordion";

const items = [
  {
    value: "item-1",
    question: "Can I change plans in the middle of a billing cycle?",
    answer:
      "Yes. Upgrades take effect right away and you pay the difference for the days left in the cycle. Downgrades start at your next renewal, so you keep everything you paid for until then. If you move from yearly to monthly, the yearly plan runs to its end date first, and nothing is refunded for the months you already used.",
  },
  {
    value: "item-2",
    question: "What happens to my projects if a payment fails?",
    answer: "Nothing is deleted. For 30 days the workspace stays fully usable while we retry the card.",
  },
  {
    value: "item-3",
    question: "Do you offer discounts for open-source projects?",
    answer: "Yes: public repositories with an OSI-approved license get the Team plan free. Apply from your billing page.",
  },
];

export default function AccordionBasic() {
  return (
    <Accordion defaultValue={["item-1"]} className="max-w-lg">
      {items.map((item) => (
        <AccordionItem key={item.value} value={item.value}>
          <AccordionTrigger>{item.question}</AccordionTrigger>
          <AccordionContent>{item.answer}</AccordionContent>
        </AccordionItem>
      ))}
    </Accordion>
  );
}
