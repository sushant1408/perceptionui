import { Button } from "@/registry/perception/ui/button";
import {
  Drawer,
  DrawerContent,
  DrawerDescription,
  DrawerHeader,
  DrawerTitle,
  DrawerTrigger,
} from "@/registry/perception/ui/drawer";

const who = ["Ana Lima", "Priya Raman", "Marcus Thorne-Okonkwo", "Jonas Becker"];
const what = [
  "published Dialog 1.4.0",
  "commented on Select: \"The empty state should say what to search for.\"",
  "renamed Toggle Group to Segmented Control, then changed it back",
  "invited leo@studio-north.com as a guest reviewer",
  "changed the Accordion's open motion to Glide",
];
const activity = Array.from({ length: 30 }, (_, i) => ({ id: i, who: who[i % 4], what: what[i % 5], when: `${i + 2} min ago` }));

export default function DrawerSnapPoints() {
  return (
    <Drawer snapPoints={["20rem", 1]}>
      <DrawerTrigger render={<Button variant="outline" />}>Activity</DrawerTrigger>
      <DrawerContent>
        <DrawerHeader>
          <DrawerTitle>Activity</DrawerTitle>
          <DrawerDescription>Drag up for the full history.</DrawerDescription>
        </DrawerHeader>
        <ol className="flex flex-col px-4 pb-4">
          {activity.map((item) => (
            <li key={item.id} className="flex flex-col gap-0.5 border-b py-2.5 text-sm last:border-b-0">
              <span>
                <span className="font-medium">{item.who}</span> {item.what}
              </span>
              <span className="text-xs text-muted-foreground tabular-nums">{item.when}</span>
            </li>
          ))}
        </ol>
      </DrawerContent>
    </Drawer>
  );
}
