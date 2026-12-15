import { CreditCard, RotateCcw, Truck } from "lucide-react";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/registry/perception/ui/accordion";

export default function AccordionLeadingIcons() {
  return (
    <Accordion defaultValue={["shipping"]} className="max-w-lg">
      <AccordionItem value="shipping">
        <AccordionTrigger>
          <Truck aria-hidden />
          Shipping
        </AccordionTrigger>
        <AccordionContent>
          <p>Standard shipping takes 3 to 5 business days and is free on orders over $50.</p>
        </AccordionContent>
      </AccordionItem>
      <AccordionItem value="returns">
        <AccordionTrigger>
          <RotateCcw aria-hidden />
          Returns and refunds
        </AccordionTrigger>
        <AccordionContent>
          <p>Return anything unused within 30 days. Refunds reach your card 5 to 10 days after we receive it.</p>
        </AccordionContent>
      </AccordionItem>
      <AccordionItem value="payment">
        <AccordionTrigger>
          <CreditCard aria-hidden />
          Payment methods we accept, including cards, bank transfers and invoices for teams
        </AccordionTrigger>
        <AccordionContent>
          <p>Visa, Mastercard and American Express everywhere; bank transfer and invoicing on Team plans and above.</p>
        </AccordionContent>
      </AccordionItem>
    </Accordion>
  );
}
