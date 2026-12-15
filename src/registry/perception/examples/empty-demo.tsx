import { ArrowUpRight, FolderOpen } from "lucide-react";
import { Button } from "@/registry/perception/ui/button";
import { Empty, EmptyContent, EmptyDescription, EmptyHeader, EmptyMedia, EmptyTitle } from "@/registry/perception/ui/empty";

export default function EmptyDemo() {
  return (
    <Empty>
      <EmptyHeader>
        <EmptyMedia variant="icon">
          <FolderOpen aria-hidden />
        </EmptyMedia>
        <EmptyTitle>No projects yet</EmptyTitle>
        <EmptyDescription>
          Projects keep your components, themes and docs together. Create your first one, or import one you already have.
        </EmptyDescription>
      </EmptyHeader>
      <EmptyContent>
        <div className="flex gap-2">
          <Button>Create project</Button>
          <Button variant="outline">Import project</Button>
        </div>
      </EmptyContent>
      <Button variant="link" size="sm" className="text-muted-foreground" render={<a href="#" />} nativeButton={false}>
        Learn more
        <ArrowUpRight data-icon="inline-end" aria-hidden />
      </Button>
    </Empty>
  );
}
