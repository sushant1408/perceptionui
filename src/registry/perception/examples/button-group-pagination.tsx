"use client";

import { ChevronLeft, ChevronRight } from "lucide-react";
import { useState } from "react";
import { Button } from "@/registry/perception/ui/button";
import { ButtonGroup } from "@/registry/perception/ui/button-group";

const PAGES = 12;

export default function ButtonGroupPagination() {
  const [page, setPage] = useState(3);

  return (
    <ButtonGroup aria-label="Pagination">
      <Button
        variant="outline"
        size="icon"
        aria-label="Previous page"
        disabled={page === 1}
        onClick={() => setPage((p) => p - 1)}
      >
        <ChevronLeft aria-hidden />
      </Button>
      <span
        aria-live="polite"
        className="flex h-8 items-center border border-input px-3 text-sm text-muted-foreground tabular-nums pointer-coarse:h-11"
      >
        Page {page} of {PAGES}
      </span>
      <Button
        variant="outline"
        size="icon"
        aria-label="Next page"
        disabled={page === PAGES}
        onClick={() => setPage((p) => p + 1)}
      >
        <ChevronRight aria-hidden />
      </Button>
    </ButtonGroup>
  );
}
