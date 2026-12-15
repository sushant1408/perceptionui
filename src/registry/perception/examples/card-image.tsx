import { Badge } from "@/registry/perception/ui/badge";
import { Button } from "@/registry/perception/ui/button";
import { Card, CardAction, CardDescription, CardFooter, CardHeader, CardTitle } from "@/registry/perception/ui/card";

export default function CardImage() {
  return (
    <Card className="w-full max-w-sm">
      <img
        src="https://images.unsplash.com/photo-1540575467063-178a50c2df87?w=800&q=80&auto=format&fit=crop"
        alt="A full conference hall facing a lit stage"
        width={800}
        height={450}
        className="aspect-video"
      />
      <CardHeader>
        <CardTitle>Interface Week 2027</CardTitle>
        <CardDescription>Three days of talks on motion, type and the details that make software feel right.</CardDescription>
        <CardAction>
          <Badge variant="secondary">Featured</Badge>
        </CardAction>
      </CardHeader>
      <CardFooter>
        <Button className="w-full">View event</Button>
      </CardFooter>
    </Card>
  );
}
