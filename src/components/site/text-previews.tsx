"use client";

import type { JSX, ReactNode } from "react";
import { AnagramSwap } from "@/registry/perception/ui/anagram-swap";
import { AssembleText } from "@/registry/perception/ui/assemble-text";
import { AuroraText } from "@/registry/perception/ui/aurora-text";
import { BlurSwap } from "@/registry/perception/ui/blur-swap";
import { BlurText } from "@/registry/perception/ui/blur-text";
import { CascadeSwap } from "@/registry/perception/ui/cascade-swap";
import { CastText } from "@/registry/perception/ui/cast-text";
import { CircleText } from "@/registry/perception/ui/circle-text";
import { ConvergeText } from "@/registry/perception/ui/converge-text";
import { CountUp } from "@/registry/perception/ui/count-up";
import { CubeSwap } from "@/registry/perception/ui/cube-swap";
import { DriftText } from "@/registry/perception/ui/drift-text";
import { FlapSwap } from "@/registry/perception/ui/flap-swap";
import { FlashlightText } from "@/registry/perception/ui/flashlight-text";
import { FlipText } from "@/registry/perception/ui/flip-text";
import { GlitchText } from "@/registry/perception/ui/glitch-text";
import { HalvesText } from "@/registry/perception/ui/halves-text";
import { LensText } from "@/registry/perception/ui/lens-text";
import { MarkText } from "@/registry/perception/ui/mark-text";
import { LiquidText } from "@/registry/perception/ui/liquid-text";
import { GrainText } from "@/registry/perception/ui/grain-text";
import { HalftoneText } from "@/registry/perception/ui/halftone-text";
import { MorphSwap } from "@/registry/perception/ui/morph-swap";
import { MosaicText } from "@/registry/perception/ui/mosaic-text";
import { DustText } from "@/registry/perception/ui/dust-text";
import { ReadAlongText } from "@/registry/perception/ui/read-along-text";
import { BlockText } from "@/registry/perception/ui/block-text";
import { BlindsText } from "@/registry/perception/ui/blinds-text";
import { IrisText } from "@/registry/perception/ui/iris-text";
import { InkText } from "@/registry/perception/ui/ink-text";
import { AfterglowText } from "@/registry/perception/ui/afterglow-text";
import { DiagonalText } from "@/registry/perception/ui/diagonal-text";
import { GrowText } from "@/registry/perception/ui/grow-text";
import { EmboldenText } from "@/registry/perception/ui/embolden-text";
import { FocusText } from "@/registry/perception/ui/focus-text";
import { RollText } from "@/registry/perception/ui/roll-text";
import { StackText } from "@/registry/perception/ui/stack-text";
import { StreakText } from "@/registry/perception/ui/streak-text";
import { DepthText } from "@/registry/perception/ui/depth-text";
import { ShearText } from "@/registry/perception/ui/shear-text";
import { LinesText } from "@/registry/perception/ui/lines-text";
import { MaskText } from "@/registry/perception/ui/mask-text";
import { Odometer } from "@/registry/perception/ui/odometer";
import { PopText } from "@/registry/perception/ui/pop-text";
import { RandomText } from "@/registry/perception/ui/random-text";
import { RepelText } from "@/registry/perception/ui/repel-text";
import { RiseText } from "@/registry/perception/ui/rise-text";
import { ScrambleText } from "@/registry/perception/ui/scramble-text";
import { ScrollRevealText } from "@/registry/perception/ui/scroll-reveal-text";
import { ShineText } from "@/registry/perception/ui/shine-text";
import { SlotSwap } from "@/registry/perception/ui/slot-swap";
import { TiltText } from "@/registry/perception/ui/tilt-text";
import { TypewriterText } from "@/registry/perception/ui/typewriter-text";
import { UnderlineText } from "@/registry/perception/ui/underline-text";
import { VelocityText } from "@/registry/perception/ui/velocity-text";
import { WaveText } from "@/registry/perception/ui/wave-text";
import { WeightText } from "@/registry/perception/ui/weight-text";
import { WipeText } from "@/registry/perception/ui/wipe-text";

type Preview = (props: { replay: number }) => JSX.Element;

const look = "text-xl font-semibold tracking-[-0.02em] whitespace-nowrap";
const line = "Refuse to be boring.";
const words = ["boring.", "ordinary.", "safe."];

const swap = (Swap: (props: { words: string[] }) => ReactNode): Preview =>
  function SwapPreview({ replay }) {
    return (
      <span key={replay} className={look}>
        Refuse to be <Swap words={words} />
      </span>
    );
  };

/** A small live sample of each text component for its gallery card. Entrances play as their card comes into view; a new `replay` plays one again. */
export const TEXT_PREVIEWS: Partial<Record<string, Preview>> = {
  "rise-text": ({ replay }) => <RiseText key={replay} className={look}>{line}</RiseText>,
  "mask-text": ({ replay }) => <MaskText key={replay} className={look}>{line}</MaskText>,
  "blur-text": ({ replay }) => <BlurText key={replay} className={look}>{line}</BlurText>,
  "wipe-text": ({ replay }) => <WipeText key={replay} className={look}>{line}</WipeText>,
  "pop-text": ({ replay }) => <PopText key={replay} className={look}>{line}</PopText>,
  "converge-text": ({ replay }) => <ConvergeText key={replay} className={look}>{line}</ConvergeText>,
  "flip-text": ({ replay }) => <FlipText key={replay} className={look}>{line}</FlipText>,
  "random-text": ({ replay }) => <RandomText key={replay} className={look}>{line}</RandomText>,
  "halves-text": ({ replay }) => <HalvesText key={replay} className={look}>{line}</HalvesText>,
  "typewriter-text": ({ replay }) => <TypewriterText key={replay} className={look}>{line}</TypewriterText>,
  "scramble-text": ({ replay }) => <ScrambleText key={replay} className={`${look} font-mono text-lg`}>{line}</ScrambleText>,
  "mark-text": ({ replay }) => (
    <MarkText key={replay} delay={200} className={look}>
      Refuse to <mark>be boring.</mark>
    </MarkText>
  ),
  "lines-text": ({ replay }) => <LinesText key={replay} className="max-w-56 text-center text-xl font-semibold tracking-[-0.02em]">{line}</LinesText>,
  "shear-text": ({ replay }) => <ShearText key={replay} className="text-xl font-semibold tracking-[-0.02em] whitespace-nowrap">{line}</ShearText>,
  "depth-text": ({ replay }) => <DepthText key={replay} className="text-xl font-semibold tracking-[-0.02em] whitespace-nowrap">{line}</DepthText>,
  "streak-text": ({ replay }) => <StreakText key={replay} className="text-xl font-semibold tracking-[-0.02em] whitespace-nowrap">{line}</StreakText>,
  "stack-text": ({ replay }) => <StackText key={replay} className="max-w-40 text-center text-xl font-semibold tracking-[-0.02em]">{line}</StackText>,
  "focus-text": ({ replay }) => <FocusText key={replay} className="text-xl font-semibold tracking-[-0.02em] whitespace-nowrap">{line}</FocusText>,
  "embolden-text": ({ replay }) => <EmboldenText key={replay} className="text-xl font-semibold tracking-[-0.02em] whitespace-nowrap">{line}</EmboldenText>,
  "grow-text": ({ replay }) => <GrowText key={replay} className="text-xl font-semibold tracking-[-0.02em] whitespace-nowrap">{line}</GrowText>,
  "diagonal-text": ({ replay }) => <DiagonalText key={replay} className="max-w-56 text-center text-xl font-semibold tracking-[-0.02em]">{line}</DiagonalText>,
  "afterglow-text": ({ replay }) => <AfterglowText key={replay} color="var(--brand)" className="text-xl font-semibold tracking-[-0.02em] whitespace-nowrap">{line}</AfterglowText>,
  "ink-text": ({ replay }) => <InkText key={replay} className="text-3xl font-semibold tracking-[-0.03em] whitespace-nowrap">Refuse boring.</InkText>,
  "iris-text": ({ replay }) => <IrisText key={replay} className="text-xl font-semibold tracking-[-0.02em] whitespace-nowrap">{line}</IrisText>,
  "blinds-text": ({ replay }) => <BlindsText key={replay} className="text-xl font-semibold tracking-[-0.02em] whitespace-nowrap">{line}</BlindsText>,
  "block-text": ({ replay }) => <BlockText key={replay} color="var(--brand)" className="text-xl font-semibold tracking-[-0.02em] whitespace-nowrap">{line}</BlockText>,
  "read-along-text": ({ replay }) => <ReadAlongText key={replay} className="max-w-56 text-center text-base">Every scroll and every page has something to say.</ReadAlongText>,
  "dust-text": ({ replay }) => <DustText key={replay} className="text-xl font-semibold tracking-[-0.02em] whitespace-nowrap">{line}</DustText>,
  "mosaic-text": ({ replay }) => <MosaicText key={replay} className="text-xl font-semibold tracking-[-0.02em] whitespace-nowrap">{line}</MosaicText>,
  "halftone-text": ({ replay }) => <HalftoneText key={replay} className="text-xl font-semibold tracking-[-0.02em] whitespace-nowrap">{line}</HalftoneText>,
  "grain-text": ({ replay }) => <GrainText key={replay} className="text-xl font-semibold tracking-[-0.02em] whitespace-nowrap">{line}</GrainText>,
  "liquid-text": ({ replay }) => <LiquidText key={replay} className="text-xl font-semibold tracking-[-0.02em] whitespace-nowrap">{line}</LiquidText>,
  "shine-text": ({ replay }) => <ShineText key={replay} className={look}>{line}</ShineText>,
  "wave-text": ({ replay }) => <WaveText key={replay} className={look}>{line}</WaveText>,
  "glitch-text": ({ replay }) => <GlitchText key={replay} className={look}>{line}</GlitchText>,
  "circle-text": ({ replay }) => <CircleText key={replay} radius={52} size={11} className="uppercase">PerceptionUI · Text</CircleText>,
  "aurora-text": ({ replay }) => <AuroraText key={replay} color="var(--brand)" className={look}>{line}</AuroraText>,
  "drift-text": ({ replay }) => <DriftText key={replay} className={look}>{line}</DriftText>,
  "slot-swap": swap(SlotSwap),
  "cube-swap": swap(CubeSwap),
  "blur-swap": swap(BlurSwap),
  "morph-swap": swap(MorphSwap),
  "cascade-swap": swap(CascadeSwap),
  "flap-swap": swap(FlapSwap),
  "anagram-swap": swap(AnagramSwap),
  odometer: ({ replay }) => <Odometer key={replay} value={12480} className="text-3xl font-semibold tracking-[-0.03em]" />,
  "count-up": ({ replay }) => <CountUp key={replay} value={12480} className="text-3xl font-semibold tracking-[-0.03em]" />,
  "weight-text": ({ replay }) => <WeightText key={replay} className="text-2xl tracking-[-0.02em] whitespace-nowrap">{line}</WeightText>,
  "repel-text": ({ replay }) => <RepelText key={replay} className={look}>{line}</RepelText>,
  "lens-text": ({ replay }) => <LensText key={replay} className={look}>{line}</LensText>,
  "tilt-text": ({ replay }) => <TiltText key={replay} color="var(--brand)" className={look}>{line}</TiltText>,
  "roll-text": ({ replay }) => <RollText key={replay} className={look}>{line}</RollText>,
  "cast-text": ({ replay }) => <CastText key={replay} className={look}>{line}</CastText>,
  "underline-text": ({ replay }) => <UnderlineText key={replay} color="var(--brand)" className={look}>{line}</UnderlineText>,
  "flashlight-text": ({ replay }) => <FlashlightText key={replay} className={look}>{line}</FlashlightText>,
  "scroll-reveal-text": ({ replay }) => <ScrollRevealText key={replay} as="span" className={look}>{line}</ScrollRevealText>,
  "velocity-text": ({ replay }) => <VelocityText key={replay} className={look}>{line}</VelocityText>,
  "assemble-text": ({ replay }) => <AssembleText key={replay} className={look}>{line}</AssembleText>,
};
