import { Card, CardContent } from "@/registry/perception/ui/card";
import { Carousel, CarouselContent, CarouselItem, CarouselNext, CarouselPrevious } from "@/registry/perception/ui/carousel";

export default function CarouselOrientation() {
  return (
    <Carousel aria-label="Numbers" orientation="vertical" opts={{ align: "start" }} className="my-12 w-full max-w-xs">
      <CarouselContent className="-mt-2 h-50">
        {Array.from({ length: 5 }, (_, index) => (
          <CarouselItem key={index} className="basis-1/2 pt-2">
            <Card size="sm" className="h-full">
              <CardContent className="flex h-full items-center justify-center">
                <span className="text-3xl font-semibold tabular-nums">{index + 1}</span>
              </CardContent>
            </Card>
          </CarouselItem>
        ))}
      </CarouselContent>
      <CarouselPrevious />
      <CarouselNext />
    </Carousel>
  );
}
