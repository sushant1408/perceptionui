"use client";

import type { JSX } from "react";
import { BlurSwap } from "@/registry/perception/ui/blur-swap";
import { BlurText } from "@/registry/perception/ui/blur-text";
import { CircleText } from "@/registry/perception/ui/circle-text";
import { ConvergeText } from "@/registry/perception/ui/converge-text";
import { CountUp } from "@/registry/perception/ui/count-up";
import { CubeSwap } from "@/registry/perception/ui/cube-swap";
import { FlipText } from "@/registry/perception/ui/flip-text";
import { GlitchText } from "@/registry/perception/ui/glitch-text";
import { HalvesText } from "@/registry/perception/ui/halves-text";
import { MarkText } from "@/registry/perception/ui/mark-text";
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
import { TypewriterText } from "@/registry/perception/ui/typewriter-text";
import { WaveText } from "@/registry/perception/ui/wave-text";
import { WeightText } from "@/registry/perception/ui/weight-text";
import { WipeText } from "@/registry/perception/ui/wipe-text";

type Preview = (props: { replay: number }) => JSX.Element;

const look = "text-xl font-semibold tracking-[-0.02em] whitespace-nowrap";
const line = "Refuse to be boring.";
const words = ["boring.", "ordinary.", "safe."];

const swap = (Swap: typeof SlotSwap): Preview =>
  function SwapPreview({ replay }) {
    return (
      <span key={replay} className={look}>
        Refuse to be <Swap words={words} />
      </span>
    );
  };

/** A small live sample of each text component for its gallery card. A new `replay` plays it again. */
export const TEXT_PREVIEWS: Partial<Record<string, Preview>> = {
  "rise-text": ({ replay }) => <RiseText key={replay} trigger="mount" className={look}>{line}</RiseText>,
  "mask-text": ({ replay }) => <MaskText key={replay} trigger="mount" className={look}>{line}</MaskText>,
  "blur-text": ({ replay }) => <BlurText key={replay} trigger="mount" className={look}>{line}</BlurText>,
  "wipe-text": ({ replay }) => <WipeText key={replay} trigger="mount" className={look}>{line}</WipeText>,
  "pop-text": ({ replay }) => <PopText key={replay} trigger="mount" className={look}>{line}</PopText>,
  "converge-text": ({ replay }) => <ConvergeText key={replay} trigger="mount" className={look}>{line}</ConvergeText>,
  "flip-text": ({ replay }) => <FlipText key={replay} trigger="mount" className={look}>{line}</FlipText>,
  "random-text": ({ replay }) => <RandomText key={replay} trigger="mount" className={look}>{line}</RandomText>,
  "halves-text": ({ replay }) => <HalvesText key={replay} trigger="mount" className={look}>{line}</HalvesText>,
  "typewriter-text": ({ replay }) => <TypewriterText key={replay} trigger="mount" className={look}>{line}</TypewriterText>,
  "scramble-text": ({ replay }) => <ScrambleText key={replay} trigger="mount" className={`${look} font-mono text-lg`}>{line}</ScrambleText>,
  "mark-text": ({ replay }) => (
    <MarkText key={replay} trigger="mount" delay={200} className={look}>
      Refuse to <mark>be boring.</mark>
    </MarkText>
  ),
  "shine-text": ({ replay }) => <ShineText key={replay} className={look}>{line}</ShineText>,
  "wave-text": ({ replay }) => <WaveText key={replay} className={look}>{line}</WaveText>,
  "glitch-text": ({ replay }) => <GlitchText key={replay} className={look}>{line}</GlitchText>,
  "circle-text": ({ replay }) => <CircleText key={replay} radius={52} size={11} className="uppercase">PerceptionUI · Text</CircleText>,
  "slot-swap": swap(SlotSwap),
  "cube-swap": swap(CubeSwap),
  "blur-swap": swap(BlurSwap),
  odometer: ({ replay }) => <Odometer key={replay} value={12480} className="text-3xl font-semibold tracking-[-0.03em]" />,
  "count-up": ({ replay }) => <CountUp key={replay} trigger="mount" value={12480} className="text-3xl font-semibold tracking-[-0.03em]" />,
  "weight-text": ({ replay }) => <WeightText key={replay} className="text-2xl tracking-[-0.02em] whitespace-nowrap">{line}</WeightText>,
  "repel-text": ({ replay }) => <RepelText key={replay} className={look}>{line}</RepelText>,
  "scroll-reveal-text": ({ replay }) => <ScrollRevealText key={replay} as="span" className={look}>{line}</ScrollRevealText>,
};
