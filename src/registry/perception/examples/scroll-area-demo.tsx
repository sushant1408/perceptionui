import { Fragment } from "react";
import { ScrollArea } from "@/registry/perception/ui/scroll-area";
import { Separator } from "@/registry/perception/ui/separator";

const tags = Array.from({ length: 50 }, (_, i) => `v1.2.0-beta.${50 - i}`);

export default function ScrollAreaDemo() {
  return (
    <ScrollArea aria-labelledby="scroll-area-demo-heading" className="h-72 w-48 rounded-lg border">
      <div className="p-4">
        <h4 id="scroll-area-demo-heading" className="mb-4 text-sm leading-none font-medium">
          Tags
        </h4>
        {tags.map((tag, i) => (
          <Fragment key={tag}>
            <div className="text-sm tabular-nums">{tag}</div>
            {i < tags.length - 1 && <Separator className="my-2" />}
          </Fragment>
        ))}
      </div>
    </ScrollArea>
  );
}
