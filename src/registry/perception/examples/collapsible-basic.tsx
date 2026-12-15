import { ChevronDown } from "lucide-react";
import { Button } from "@/registry/perception/ui/button";
import { Card, CardContent } from "@/registry/perception/ui/card";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/registry/perception/ui/collapsible";

export default function CollapsibleBasic() {
  return (
    <Card className="w-full max-w-sm">
      <CardContent>
        <Collapsible className="rounded-lg transition-colors duration-150 ease-out data-open:bg-accent/50">
          <CollapsibleTrigger render={<Button variant="ghost" className="w-full justify-between" />}>
            Product details
            <ChevronDown
              aria-hidden
              className="transition-[rotate] duration-300 ease-[cubic-bezier(0.32,0.72,0,1)] in-data-panel-open:rotate-180 motion-reduce:transition-none"
            />
          </CollapsibleTrigger>
          <CollapsibleContent>
            <div className="flex flex-col items-start gap-3 px-3 pt-1 pb-3 text-sm text-muted-foreground">
              <p>
                The USB-C dock adds two displays, Ethernet and 100 W charging to any laptop. It ships with a 2 m braided
                cable and a two-year warranty.
              </p>
              <Button size="xs" variant="outline">
                Learn more
              </Button>
            </div>
          </CollapsibleContent>
        </Collapsible>
      </CardContent>
    </Card>
  );
}
