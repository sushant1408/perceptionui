"use client";

import { Minus, Plus } from "lucide-react";
import { useState } from "react";
import { Button } from "@/registry/perception/ui/button";
import { ButtonGroup } from "@/registry/perception/ui/button-group";

export default function ButtonGroupOrientation() {
  const [zoom, setZoom] = useState(100);

  return (
    <div className="flex items-center gap-4">
      <ButtonGroup orientation="vertical" aria-label="Zoom">
        <Button variant="outline" size="icon" aria-label="Zoom in" disabled={zoom >= 200} onClick={() => setZoom((z) => z + 25)}>
          <Plus aria-hidden />
        </Button>
        <Button variant="outline" size="icon" aria-label="Zoom out" disabled={zoom <= 50} onClick={() => setZoom((z) => z - 25)}>
          <Minus aria-hidden />
        </Button>
      </ButtonGroup>
      <span aria-live="polite" className="w-12 text-sm text-muted-foreground tabular-nums">
        {zoom}%
      </span>
    </div>
  );
}
