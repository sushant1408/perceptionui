import { ChevronRight } from "lucide-react";
import { Button } from "@/registry/perception/ui/button";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/registry/perception/ui/card";

const includes = [
  "Weekly usage across every project",
  "Deploys and how long each build took",
  "Errors grouped by the page they happened on",
];

export default function CardSmall() {
  return (
    <Card size="sm" className="w-full max-w-xs">
      <CardHeader>
        <CardTitle>Scheduled reports</CardTitle>
        <CardDescription>A summary of your workspace, sent to your inbox every Monday.</CardDescription>
      </CardHeader>
      <CardContent>
        <ul className="flex flex-col gap-2">
          {includes.map((item) => (
            <li key={item} className="flex items-start gap-2">
              <ChevronRight aria-hidden className="mt-0.5 size-4 shrink-0 text-muted-foreground" />
              {item}
            </li>
          ))}
        </ul>
      </CardContent>
      <CardFooter className="gap-2">
        <Button size="sm">Set up scheduled reports</Button>
        <Button size="sm" variant="outline">
          Not now
        </Button>
      </CardFooter>
    </Card>
  );
}
