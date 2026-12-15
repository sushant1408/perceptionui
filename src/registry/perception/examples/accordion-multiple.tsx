import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/registry/perception/ui/accordion";

export default function AccordionMultiple() {
  return (
    <Accordion multiple defaultValue={["notifications"]} className="max-w-lg">
      <AccordionItem value="notifications">
        <AccordionTrigger>Notification settings</AccordionTrigger>
        <AccordionContent>
          Choose which emails you get: the Monday report, review requests and mentions. Mentions always reach you, even
          when everything else is off.
        </AccordionContent>
      </AccordionItem>
      <AccordionItem value="privacy">
        <AccordionTrigger>Privacy and security</AccordionTrigger>
        <AccordionContent>
          Turn on two-factor sign-in, see every device signed in to your account and sign them out one by one.
        </AccordionContent>
      </AccordionItem>
      <AccordionItem value="billing">
        <AccordionTrigger>Billing and subscription</AccordionTrigger>
        <AccordionContent>
          Your plan renews on January 14 for $240.00. Change the card, download invoices or switch to monthly billing.
        </AccordionContent>
      </AccordionItem>
    </Accordion>
  );
}
