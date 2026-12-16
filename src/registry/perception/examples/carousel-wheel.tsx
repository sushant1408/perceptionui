import { Card, CardContent } from "@/registry/perception/ui/card";
import { Carousel, CarouselContent, CarouselItem, CarouselNext, CarouselPrevious } from "@/registry/perception/ui/carousel";

export default function CarouselWheel() {
  return (
    <Carousel aria-label="Numbers" wheel opts={{ align: "start" }} className="w-full max-w-48 sm:max-w-sm">
      <CarouselContent>
        {Array.from({ length: 6 }, (_, index) => (
          <CarouselItem key={index} className="basis-1/2 sm:basis-1/3">
            <Card size="sm">
              <CardContent className="flex aspect-square items-center justify-center">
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
