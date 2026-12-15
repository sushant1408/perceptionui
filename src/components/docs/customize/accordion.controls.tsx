"use client";

import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/registry/perception/ui/accordion";
import type { ControlsDef } from "./types";

/** The Accordion demo, with "multiple" from the panel. At defaults it renders exactly `accordion-demo.tsx`. */
export const accordionControls: ControlsDef = {
  controls: [{ kind: "toggle", prop: "multiple", label: "Multiple", default: false, code: [{ tag: "Accordion" }] }],
  render: (values) => (
    <Accordion multiple={values.multiple === true ? true : undefined} defaultValue={["shipping"]} className="max-w-lg">
      <AccordionItem value="shipping">
        <AccordionTrigger>What are your shipping options?</AccordionTrigger>
        <AccordionContent>
          <p>
            Standard shipping takes 3 to 5 business days and is free on orders over $50. Express shipping arrives in 1 to 2
            business days for $14.
          </p>
          <p>Orders placed before 2:00 p.m. Pacific ship the same day.</p>
        </AccordionContent>
      </AccordionItem>
      <AccordionItem value="returns">
        <AccordionTrigger>What is your return policy?</AccordionTrigger>
        <AccordionContent>
          <p>
            Return anything unused within 30 days for a full refund. Start a return from your order page and we&apos;ll email
            a prepaid label.
          </p>
        </AccordionContent>
      </AccordionItem>
      <AccordionItem value="support">
        <AccordionTrigger>How do I reach customer support?</AccordionTrigger>
        <AccordionContent>
          <p>
            Email <a href="mailto:support@perception-labs.dev">support@perception-labs.dev</a> or use the chat in the
            corner of any page. We answer within 4 hours on weekdays.
          </p>
        </AccordionContent>
      </AccordionItem>
    </Accordion>
  ),
};
