import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/registry/perception/ui/card";
import {
  Carousel,
  CarouselContent,
  CarouselDots,
  CarouselItem,
  CarouselNext,
  CarouselPause,
  CarouselPrevious,
} from "@/registry/perception/ui/carousel";

const quotes = [
  { quote: "We shipped the new onboarding in a week. The components just fit together.", name: "Ana Lima", role: "Design lead, Northwind" },
  { quote: "Every state is already designed, so our reviews are about the product, not padding.", name: "Sam Okafor", role: "Engineer, Lumen" },
  { quote: "The motion feels considered without ever getting in the way.", name: "Priya Raman", role: "Founder, Orbitly" },
  { quote: "Dark mode worked on the first try. That never happens.", name: "Jonah Reyes", role: "Frontend, Fieldnote" },
];

export default function CarouselAutoplay() {
  return (
    <Carousel aria-label="What teams say" autoplay={5000} opts={{ loop: true }} className="w-full max-w-48 sm:max-w-xs">
      <CarouselContent>
        {quotes.map(({ quote, name, role }) => (
          <CarouselItem key={name}>
            <Card className="h-full">
              <CardContent className="flex-1">
                <p className="text-pretty">{quote}</p>
              </CardContent>
              <CardHeader>
                <CardTitle>{name}</CardTitle>
                <CardDescription>{role}</CardDescription>
              </CardHeader>
            </Card>
          </CarouselItem>
        ))}
      </CarouselContent>
      <CarouselPrevious />
      <CarouselNext />
      <div className="mt-3 flex items-center justify-between">
        <CarouselDots />
        <CarouselPause />
      </div>
    </Carousel>
  );
}
