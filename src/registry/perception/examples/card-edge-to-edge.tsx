import { Button } from "@/registry/perception/ui/button";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/registry/perception/ui/card";

const sections = [
  ["Your account", "You are responsible for everything that happens under your account, including the actions of anyone you invite to a workspace."],
  ["Your content", "You keep every right to what you publish. You give us permission to host, copy and display it only as far as we need to run the service for you."],
  ["Acceptable use", "Don't use the service to break the law, to send spam, or to probe, scan or overload our systems or anyone else's."],
  ["Payment", "Paid plans renew every month until you cancel. Cancelling stops the next renewal; it doesn't refund the current month."],
  ["Changes", "We'll tell you by email at least thirty days before a change to these terms takes effect."],
] as const;

export default function CardEdgeToEdge() {
  return (
    <Card className="w-full max-w-sm">
      <CardHeader>
        <CardTitle>Terms of Service</CardTitle>
        <CardDescription>Last updated December 2026</CardDescription>
      </CardHeader>
      <CardContent>
        <div
          role="region"
          aria-label="Terms of Service text"
          tabIndex={0}
          className="-mx-(--card-spacing) flex max-h-48 flex-col gap-3 overflow-y-auto border-y px-(--card-spacing) py-3 text-muted-foreground outline-1 -outline-offset-1 outline-transparent transition-[outline-color] duration-150 ease-out focus-visible:outline-ring"
        >
          {sections.map(([title, body]) => (
            <p key={title}>
              <span className="font-medium text-foreground">{title}.</span> {body}
            </p>
          ))}
        </div>
      </CardContent>
      <CardFooter className="justify-end gap-2">
        <Button variant="outline">Decline</Button>
        <Button>Accept</Button>
      </CardFooter>
    </Card>
  );
}
