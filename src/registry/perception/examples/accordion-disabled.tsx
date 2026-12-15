import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/registry/perception/ui/accordion";

export default function AccordionDisabled() {
  return (
    <Accordion className="max-w-lg">
      <AccordionItem value="access">
        <AccordionTrigger>Can I invite people outside my company?</AccordionTrigger>
        <AccordionContent>Yes. Guests can view and comment, but they can&apos;t publish or change settings.</AccordionContent>
      </AccordionItem>
      <AccordionItem value="premium" disabled>
        <AccordionTrigger>Premium feature information (on the Team plan)</AccordionTrigger>
        <AccordionContent>Audit logs, single sign-on and a 99.9% uptime commitment.</AccordionContent>
      </AccordionItem>
      <AccordionItem value="email">
        <AccordionTrigger>How do I change my email address?</AccordionTrigger>
        <AccordionContent>From your account page. We send a link to the new address to confirm it.</AccordionContent>
      </AccordionItem>
    </Accordion>
  );
}
