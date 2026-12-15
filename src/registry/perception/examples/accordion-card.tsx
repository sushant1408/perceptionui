import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/registry/perception/ui/accordion";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/registry/perception/ui/card";

export default function AccordionCard() {
  return (
    <Card className="w-full max-w-md">
      <CardHeader>
        <CardTitle>Subscription and billing</CardTitle>
        <CardDescription>Answers to what teams ask most about plans and invoices.</CardDescription>
      </CardHeader>
      <CardContent>
        <Accordion defaultValue={["plans"]}>
          <AccordionItem value="plans">
            <AccordionTrigger>Which plan is right for my team?</AccordionTrigger>
            <AccordionContent>
              Free covers 3 people and public components. Team adds private components, review requests and audit logs, at
              $12 per person per month.
            </AccordionContent>
          </AccordionItem>
          <AccordionItem value="invoices">
            <AccordionTrigger>Where do I find past invoices?</AccordionTrigger>
            <AccordionContent>On the billing page, as PDFs. Owners also get each one by email.</AccordionContent>
          </AccordionItem>
          <AccordionItem value="cancel">
            <AccordionTrigger>What happens if I cancel?</AccordionTrigger>
            <AccordionContent>The workspace moves to Free at the end of the cycle. Nothing is deleted.</AccordionContent>
          </AccordionItem>
        </Accordion>
      </CardContent>
    </Card>
  );
}
