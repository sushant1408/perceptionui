"use client";

import { Card, CardContent } from "@/registry/perception/ui/card";
import { Carousel, CarouselContent, CarouselItem, CarouselNext, CarouselPrevious } from "@/registry/perception/ui/carousel";
import type { ControlsDef } from "./types";

/** The Carousel demo, turned on its side, looping or moved by the wheel. At defaults it renders exactly `carousel-demo.tsx`. */
export const carouselControls: ControlsDef = {
  controls: [
    {
      kind: "select",
      prop: "orientation",
      label: "Orientation",
      options: ["horizontal", "vertical"],
      default: "horizontal",
      // Upright, the track needs a height, and each card fills its slide instead of being square.
      code: (source, choice) =>
        choice === "horizontal"
          ? source
          : source
              .replace("<Carousel ", '<Carousel orientation="vertical" ')
              .replace('className="w-full max-w-48 sm:max-w-xs"', 'className="my-12 w-full max-w-48 sm:max-w-xs"')
              .replace("<CarouselContent>", '<CarouselContent className="h-56">')
              .replace("<Card>", '<Card className="h-full">')
              .replace("flex aspect-square items-center justify-center", "flex h-full items-center justify-center"),
    },
    {
      kind: "toggle",
      prop: "loop",
      label: "Loop",
      default: false,
      code: [{ tag: "Carousel", prop: "opts", value: (choice) => (choice ? { expr: "{ loop: true }" } : null) }],
    },
    {
      kind: "toggle",
      prop: "wheel",
      label: "Wheel",
      default: false,
      code: [{ tag: "Carousel", value: (choice) => (choice ? true : null) }],
    },
  ],
  render: (values) => {
    const vertical = values.orientation === "vertical";
    return (
      <Carousel
        key={String(values.orientation)}
        aria-label="Numbers"
        orientation={vertical ? "vertical" : undefined}
        opts={values.loop ? { loop: true } : undefined}
        wheel={values.wheel ? true : undefined}
        className={vertical ? "my-12 w-full max-w-48 sm:max-w-xs" : "w-full max-w-48 sm:max-w-xs"}
      >
        <CarouselContent className={vertical ? "h-56" : undefined}>
          {Array.from({ length: 5 }, (_, index) => (
            <CarouselItem key={index}>
              <Card className={vertical ? "h-full" : undefined}>
                <CardContent className={vertical ? "flex h-full items-center justify-center" : "flex aspect-square items-center justify-center"}>
                  <span className="text-4xl font-semibold tabular-nums">{index + 1}</span>
                </CardContent>
              </Card>
            </CarouselItem>
          ))}
        </CarouselContent>
        <CarouselPrevious />
        <CarouselNext />
      </Carousel>
    );
  },
};
