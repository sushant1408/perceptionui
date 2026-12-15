import { Button } from "@/registry/perception/ui/button";
import {
  Drawer,
  DrawerClose,
  DrawerContent,
  DrawerDescription,
  DrawerFooter,
  DrawerHeader,
  DrawerTitle,
  DrawerTrigger,
} from "@/registry/perception/ui/drawer";

const sides = [
  { label: "Top", direction: "up" },
  { label: "Right", direction: "right" },
  { label: "Bottom", direction: "down" },
  { label: "Left", direction: "left" },
] as const;

export default function DrawerPosition() {
  return (
    <div className="flex flex-wrap gap-2">
      {sides.map(({ label, direction }) => (
        <Drawer key={label} swipeDirection={direction}>
          <DrawerTrigger render={<Button variant="outline" />}>{label}</DrawerTrigger>
          <DrawerContent>
            <DrawerHeader>
              <DrawerTitle>Opened from the {label.toLowerCase()}</DrawerTitle>
              <DrawerDescription>
                Swipe it back toward its edge to close it. Its swipe direction sets both where it comes from and
                where it goes.
              </DrawerDescription>
            </DrawerHeader>
            <DrawerFooter>
              <DrawerClose render={<Button variant="outline" />}>Close</DrawerClose>
            </DrawerFooter>
          </DrawerContent>
        </Drawer>
      ))}
    </div>
  );
}
