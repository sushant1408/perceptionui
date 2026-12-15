import { Cloud } from "lucide-react";
import { Button } from "@/registry/perception/ui/button";
import { Empty, EmptyContent, EmptyDescription, EmptyHeader, EmptyMedia, EmptyTitle } from "@/registry/perception/ui/empty";

export default function EmptyOutline() {
  return (
    <Empty className="border">
      <EmptyHeader>
        <EmptyMedia variant="icon">
          <Cloud aria-hidden />
        </EmptyMedia>
        <EmptyTitle>Nothing in cloud storage</EmptyTitle>
        <EmptyDescription>Upload files here to reach them from any device and share them with your team.</EmptyDescription>
      </EmptyHeader>
      <EmptyContent>
        <Button variant="outline" size="sm">
          Upload files
        </Button>
      </EmptyContent>
    </Empty>
  );
}
