import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/registry/perception/ui/card";
import { Marquee, MarqueeContent, MarqueeFade, MarqueeItem, MarqueePause } from "@/registry/perception/ui/marquee";

const rows = [
  [
    { quote: "We shipped the new onboarding in a week. The components just fit together.", name: "Ana Lima", role: "Design lead, Northwind" },
    { quote: "Every state is already designed, so our reviews are about the product, not padding.", name: "Sam Okafor", role: "Engineer, Lumen" },
    { quote: "The motion feels considered without ever getting in the way.", name: "Priya Raman", role: "Founder, Orbitly" },
  ],
  [
    { quote: "Dark mode worked on the first try. That never happens.", name: "Jonah Reyes", role: "Frontend, Fieldnote" },
    { quote: "Our docs site finally looks like the product it describes.", name: "Mei Chen", role: "Product, Quartz" },
    { quote: "Accessible by default meant one less audit before launch.", name: "Leo Brandt", role: "Staff engineer, Harbor" },
  ],
];

export default function MarqueeTestimonials() {
  return (
    <div className="flex w-full max-w-2xl flex-col gap-4">
      {rows.map((quotes, row) => (
        <Marquee key={row} aria-label={row === 0 ? "Testimonials" : "More testimonials"} direction={row === 0 ? "left" : "right"} gap={16}>
          <MarqueeFade />
          <MarqueeContent>
            {quotes.map(({ quote, name, role }) => (
              <MarqueeItem key={name} className="self-stretch">
                <Card size="sm" className="h-full w-72 justify-between">
                  <CardContent>
                    <p className="text-sm text-pretty">{quote}</p>
                  </CardContent>
                  <CardHeader>
                    <CardTitle>{name}</CardTitle>
                    <CardDescription>{role}</CardDescription>
                  </CardHeader>
                </Card>
              </MarqueeItem>
            ))}
          </MarqueeContent>
          <MarqueePause />
        </Marquee>
      ))}
    </div>
  );
}
