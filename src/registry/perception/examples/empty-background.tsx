import { Bell, RefreshCw } from "lucide-react";
import { Button } from "@/registry/perception/ui/button";
import { Empty, EmptyContent, EmptyDescription, EmptyHeader, EmptyMedia, EmptyTitle } from "@/registry/perception/ui/empty";

export default function EmptyBackground() {
  return (
    <Empty className="bg-muted/50">
      <EmptyHeader>
        <EmptyMedia variant="icon">
          <Bell aria-hidden />
        </EmptyMedia>
        <EmptyTitle>You&apos;re all caught up</EmptyTitle>
        <EmptyDescription>New comments, mentions and invitations will show up here.</EmptyDescription>
      </EmptyHeader>
      <EmptyContent>
        <Button variant="outline" size="sm">
          <RefreshCw data-icon="inline-start" aria-hidden />
          Refresh
        </Button>
      </EmptyContent>
    </Empty>
  );
}
