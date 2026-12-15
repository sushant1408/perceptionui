import { Minus, Plus } from "lucide-react";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/registry/perception/ui/accordion";

const items = [
  {
    value: "trial",
    question: "Is there a free trial?",
    answer: "Every plan starts with 14 days free. We don't ask for a card until you choose to stay.",
  },
  {
    value: "seats",
    question: "Can I change the number of seats later?",
    answer: "Add or remove seats at any time from Billing. You pay for the days each seat was active.",
  },
  {
    value: "export",
    question: "Can I export my data if I leave?",
    answer: "Yes. Export every project as JSON or CSV from Settings, and keep access for 30 days after you cancel.",
  },
];

export default function AccordionIcons() {
  return (
    <Accordion defaultValue={["trial"]} className="max-w-lg">
      {items.map((item) => (
        <AccordionItem key={item.value} value={item.value}>
          <AccordionTrigger icon={<Plus />} openIcon={<Minus />}>
            {item.question}
          </AccordionTrigger>
          <AccordionContent>
            <p>{item.answer}</p>
          </AccordionContent>
        </AccordionItem>
      ))}
    </Accordion>
  );
}
