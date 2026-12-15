import { ChevronLeft, ChevronRight } from "lucide-react";
import { Pagination, PaginationContent, PaginationItem, PaginationLink } from "@/registry/perception/ui/pagination";

export default function PaginationIcons() {
  return (
    <Pagination>
      <PaginationContent>
        <PaginationItem>
          <PaginationLink href="#" aria-label="Go to previous page">
            <ChevronLeft aria-hidden />
          </PaginationLink>
        </PaginationItem>
        <PaginationItem>
          <span className="px-2 text-sm text-muted-foreground tabular-nums">Page 2 of 10</span>
        </PaginationItem>
        <PaginationItem>
          <PaginationLink href="#" aria-label="Go to next page">
            <ChevronRight aria-hidden />
          </PaginationLink>
        </PaginationItem>
      </PaginationContent>
    </Pagination>
  );
}
