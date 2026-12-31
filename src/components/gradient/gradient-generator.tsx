"use client";

import { Eye, EyeOff, FlipHorizontal2, FlipVertical2, LayoutDashboard, Link as LinkIcon, Palette, Redo2, Undo2 } from "lucide-react";
import { useEffect, useState } from "react";
import { shuffledColors, shuffledLine, shuffledPlaces } from "@/lib/gradient/ideas";
import { encodeGradient, type Gradient } from "@/lib/gradient/model";
import { Button } from "@/registry/perception/ui/button";
import { CopyButton } from "@/registry/perception/ui/copy-button";
import { GradientCanvas } from "./gradient-canvas";
import { GradientCode } from "./gradient-code";
import { GradientIdeas } from "./gradient-ideas";
import { GradientPanel, Tool } from "./gradient-panel";
import { GradientPreviews } from "./gradient-previews";
import { addressOf, useGradientEditor } from "./use-gradient-editor";

const canvasSize = "aspect-[4/3] max-h-[42svh] w-full sm:aspect-[16/10] lg:max-h-none";
const columns = "grid gap-4 lg:grid-cols-[minmax(0,1fr)_18.5rem] lg:grid-rows-[auto_auto_1fr] lg:gap-x-6";

/** Holds the generator's place until the gradient in the address is known, so a shared one never flashes another first. */
export function GradientGeneratorFallback() {
  return (
    <div aria-hidden className={columns}>
      <div className={`${canvasSize} rounded-2xl bg-card`} />
      <div className="h-[47rem] rounded-2xl bg-card lg:col-start-2 lg:row-span-3 lg:row-start-1" />
    </div>
  );
}

/** The gradient generator: a canvas to drag colors on, their settings, and the result as code, an image or a link. */
export function GradientGenerator() {
  const editor = useGradientEditor();
  const { gradient, undo, redo, canUndo, canRedo, deal, flip, load, set } = editor;
  const [handles, setHandles] = useState(true);
  const [copyFailed, setCopyFailed] = useState(false);

  const isEmpty = gradient.pools.length === 0;

  const shuffleLayout = () => (gradient.type === "mesh" ? deal(shuffledPlaces(gradient.pools.length)) : set(shuffledLine()));
  const shuffleColors = () => {
    // Colors that match keep matching, so a hard edge or a closed circle survives.
    const before = [...new Set(gradient.pools.map((pool) => pool.color))];
    const after = shuffledColors(before.length);
    deal(gradient.pools.map((pool) => ({ color: after[before.indexOf(pool.color)] })));
  };

  const pick = (next: Gradient) => {
    load(next);
    // Building from nothing needs something to hold.
    if (next.pools.length === 0) setHandles(true);
  };

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key.toLowerCase() !== "z" || !(event.metaKey || event.ctrlKey) || event.altKey) return;
      // In a text field, undo belongs to the text. A slider's hidden input has none.
      if ((event.target as HTMLElement).closest?.("input:not([type=range]), textarea, [contenteditable=true]")) return;
      event.preventDefault();
      if (event.shiftKey) redo();
      else undo();
    };
    addEventListener("keydown", onKeyDown);
    return () => removeEventListener("keydown", onKeyDown);
  }, [undo, redo]);

  return (
    <div className="flex flex-col gap-20">
      <div className={columns}>
        {/* On a phone the gradient stays in view while its settings scroll by underneath. */}
        <GradientCanvas editor={editor} handles={handles} className={`${canvasSize} max-lg:sticky max-lg:top-20 max-lg:z-30 max-lg:shadow-[0_0_0_8px_var(--background)]`} />
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div role="group" aria-label="Edit" className="flex items-center max-sm:-ml-2">
            <Tool label="Undo" disabled={!canUndo} onClick={undo}>
              <Undo2 aria-hidden />
            </Tool>
            <Tool label="Redo" disabled={!canRedo} onClick={redo}>
              <Redo2 aria-hidden />
            </Tool>
            <Tool label="Mirror left to right" disabled={isEmpty} onClick={() => flip("x")}>
              <FlipHorizontal2 aria-hidden />
            </Tool>
            <Tool label="Turn upside down" disabled={isEmpty} onClick={() => flip("y")}>
              <FlipVertical2 aria-hidden />
            </Tool>
            <Tool label={handles ? "Hide the handles" : "Show the handles"} onClick={() => setHandles(!handles)}>
              {handles ? <Eye aria-hidden /> : <EyeOff aria-hidden />}
            </Tool>
          </div>
          <div className="flex flex-wrap items-center gap-2 max-sm:w-full max-sm:*:grow">
            <Button variant="outline" disabled={isEmpty} focusableWhenDisabled onClick={shuffleLayout}>
              <LayoutDashboard aria-hidden data-icon="inline-start" />
              Shuffle layout
            </Button>
            <Button variant="outline" disabled={isEmpty} focusableWhenDisabled onClick={shuffleColors}>
              <Palette aria-hidden data-icon="inline-start" />
              Shuffle colors
            </Button>
            <CopyButton variant="default" icon={<LinkIcon />} value={() => addressOf(gradient).href} onCopy={() => setCopyFailed(false)} onCopyError={() => setCopyFailed(true)}>
              Copy link
            </CopyButton>
          </div>
          <p role="status" className="basis-full text-[13px] text-muted-foreground empty:hidden">
            {copyFailed && "Your browser didn't allow copying. The link is in the address bar."}
          </p>
        </div>
        <GradientPanel editor={editor} className="self-start lg:col-start-2 lg:row-span-3 lg:row-start-1" />
        <GradientIdeas type={gradient.type} current={encodeGradient(gradient)} onPick={pick} />
      </div>
      {isEmpty ? (
        <p className="text-pretty text-muted-foreground">Add a color to see it in place, and to get the code.</p>
      ) : (
        <>
          <GradientPreviews gradient={gradient} />
          <GradientCode gradient={gradient} />
        </>
      )}
    </div>
  );
}
